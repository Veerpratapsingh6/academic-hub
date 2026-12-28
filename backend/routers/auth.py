from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy.orm import Session
from datetime import datetime, timezone
import jwt
import os

import models
from database import get_db
from schemas import UserCreate, UserLogin

from security import (
    get_current_user,
    get_recent_failed_attempts,
    record_login_attempt,
    create_access_token,
    create_and_store_refresh_token,
    hash_refresh_token,
    set_csrf_cookie,
    get_jwt_config,
)

from pwdlib import PasswordHash

router = APIRouter()
password_hash = PasswordHash.recommended()

@router.get("/auth/me")
def get_me(current_user: models.User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "department": current_user.department,
        "year": current_user.year,
        "college": current_user.college,
        "role": current_user.role
    }

@router.post("/register")
def register(user: UserCreate, db: Session = Depends(get_db)):

    existing_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    hashed_password = password_hash.hash(user.password)

    new_user = models.User(
        name=user.name,
        email=user.email,
        password=hashed_password
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "User registered successfully",
        "user": {
            "id": new_user.id,
            "name": new_user.name,
            "email": new_user.email
        }
    }

@router.post("/login")
def login(
    user: UserLogin,
    response: Response,
    db: Session = Depends(get_db)
):

    failed_attempts = get_recent_failed_attempts(
        user.email.lower(),
        db
    )

    if failed_attempts >= 5:
        raise HTTPException(
            status_code=429,
            detail="Too many failed login attempts. Please try again after 15 minutes."
        )

    existing_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    if not existing_user:
        record_login_attempt(user.email.lower(), db, False)
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    password_valid = password_hash.verify(
        user.password,
        existing_user.password
    )

    if not password_valid:
        record_login_attempt(user.email.lower(), db, False)
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not existing_user.is_active:
        raise HTTPException(
            status_code=403,
            detail="Your account has been deactivated. Contact administrator."
        )

    record_login_attempt(user.email.lower(), db, True)

    token = create_access_token(existing_user.id, db)

    refresh_token, family_id = create_and_store_refresh_token(
        existing_user.id,
        db
    )

    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=os.getenv("COOKIE_SECURE", "false").lower() == "true",
        samesite="lax",
        max_age=1800,
        path="/"
    )

    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=os.getenv("COOKIE_SECURE", "false").lower() == "true",
        samesite="lax",
        max_age=604800,
        path="/"
    )

    set_csrf_cookie(response)

    return {
        "message": "Login successful",
        "user": {
            "id": existing_user.id,
            "name": existing_user.name,
            "email": existing_user.email
        }
    }

@router.post("/auth/refresh")
def refresh_access_token(
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    origin = request.headers.get("origin")

    allowed_origins = {
        item.strip()
        for item in os.getenv(
            "FRONTEND_ORIGINS",
            "http://localhost:5173"
        ).split(",")
        if item.strip()
    }
    
    if origin not in allowed_origins:
        raise HTTPException(
            status_code=403,
            detail="Invalid request origin"
        )

    refresh_token = request.cookies.get("refresh_token")

    if not refresh_token:
        raise HTTPException(
            status_code=401,
            detail="Refresh token missing"
        )

    token_hash = hash_refresh_token(refresh_token)

    stored_token = db.query(models.RefreshToken).filter(
        models.RefreshToken.token_hash == token_hash
    ).first()

    if not stored_token:
        raise HTTPException(
            status_code=401,
            detail="Invalid refresh token"
        )

    if stored_token.revoked_at is not None:
        db.query(models.RefreshToken).filter(
            models.RefreshToken.family_id == stored_token.family_id
        ).update(
            {"revoked_at": datetime.now(timezone.utc)},
            synchronize_session=False
        )
        db.commit()

        raise HTTPException(
            status_code=401,
            detail="Refresh token reuse detected. Please login again."
        )

    if stored_token.expires_at <= datetime.now(timezone.utc):
        raise HTTPException(
            status_code=401,
            detail="Refresh token expired"
        )

    user_id = stored_token.user_id
    family_id = stored_token.family_id

    user = db.query(models.User).filter(
        models.User.id == user_id
    ).first()

    if not user or not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="Account is inactive or unavailable"
        )

    stored_token.revoked_at = datetime.now(timezone.utc)
    db.commit()

    new_refresh_token, _ = create_and_store_refresh_token(
        user_id,
        db,
        family_id
    )

    new_access_token = create_access_token(user_id, db)

    response.set_cookie(
        key="access_token",
        value=new_access_token,
        httponly=True,
        secure=os.getenv("COOKIE_SECURE", "false").lower() == "true",
        samesite="lax",
        max_age=1800,
        path="/"
    )

    response.set_cookie(
        key="refresh_token",
        value=new_refresh_token,
        httponly=True,
        secure=os.getenv("COOKIE_SECURE", "false").lower() == "true",
        samesite="lax",
        max_age=604800,
        path="/"
    )

    return {"message": "Token refreshed successfully"}

@router.post("/logout")
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    refresh_token = request.cookies.get("refresh_token")

    if refresh_token:
        token_hash = hash_refresh_token(refresh_token)

        stored_token = db.query(models.RefreshToken).filter(
            models.RefreshToken.token_hash == token_hash
        ).first()

        if stored_token and stored_token.revoked_at is None:
            db.query(models.RefreshToken).filter(
                models.RefreshToken.family_id == stored_token.family_id,
                models.RefreshToken.revoked_at.is_(None)
            ).update(
                {"revoked_at": datetime.now(timezone.utc)},
                synchronize_session=False
            )
            db.commit()

    access_token = request.cookies.get("access_token")

    if access_token:
        try:
            JWT_SECRET_KEY, JWT_ALGORITHM = get_jwt_config()

            payload = jwt.decode(
                access_token,
                JWT_SECRET_KEY,
                algorithms=[JWT_ALGORITHM]
            )

            token_jti = payload.get("jti")

            if token_jti:
                stored_access_token = db.query(
                    models.AccessToken
                ).filter(
                    models.AccessToken.token_jti == token_jti
                ).first()

                if stored_access_token and stored_access_token.revoked_at is None:
                    stored_access_token.revoked_at = datetime.now(timezone.utc)
                    db.commit()

        except jwt.InvalidTokenError:
            pass

    response.delete_cookie(
        key="access_token",
        path="/",
        httponly=True,
        secure=os.getenv("COOKIE_SECURE", "false").lower() == "true",
        samesite="lax"
    )

    response.delete_cookie(
        key="refresh_token",
        path="/",
        httponly=True,
        secure=os.getenv("COOKIE_SECURE", "false").lower() == "true",
        samesite="lax"
    )

    response.delete_cookie(
        key="csrf_token",
        path="/",
        secure=os.getenv("COOKIE_SECURE", "false").lower() == "true",
        samesite="lax"
    )

    return {"message": "Logout successful"}