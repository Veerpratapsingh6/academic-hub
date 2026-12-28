import os
import uuid
import jwt
import hmac
import hashlib
import secrets

from datetime import datetime, timedelta, timezone

from fastapi import Depends, HTTPException, Request, Response
from sqlalchemy.orm import Session

import models


def get_jwt_config():
    from main import JWT_SECRET_KEY, JWT_ALGORITHM
    return JWT_SECRET_KEY, JWT_ALGORITHM

from database import get_db


def verify_access_token(token: str, db: Session):
    JWT_SECRET_KEY, JWT_ALGORITHM = get_jwt_config()

    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM]
        )

        user_id = payload.get("sub")
        token_jti = payload.get("jti")

        if user_id is None or token_jti is None:
            raise HTTPException(status_code=401, detail="Invalid token")

        access_token_record = db.query(models.AccessToken).filter(
            models.AccessToken.token_jti == token_jti
        ).first()

        if (
            access_token_record is None
            or access_token_record.revoked_at is not None
            or access_token_record.user_id != int(user_id)
        ):
            raise HTTPException(
                status_code=401,
                detail="Access token revoked or invalid"
            )

        return int(user_id)

    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")

    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


def get_current_user(
    request: Request,
    db: Session = Depends(get_db)
):
    token = request.cookies.get("access_token")

    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    user_id = verify_access_token(token, db)

    user = db.query(models.User).filter(
        models.User.id == user_id
    ).first()

    if user is None:
        raise HTTPException(status_code=401, detail="User not found")

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="Your account has been deactivated."
        )

    return user


def get_current_admin(
    current_user=Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required."
        )

    return current_user

def create_access_token(user_id: int, db: Session):
    JWT_SECRET_KEY, JWT_ALGORITHM = get_jwt_config()

    expire = datetime.now(timezone.utc) + timedelta(minutes=30)
    token_jti = str(uuid.uuid4())

    payload = {
        "sub": str(user_id),
        "jti": token_jti,
        "exp": expire
    }

    token = jwt.encode(payload, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)

    access_token_record = models.AccessToken(
        user_id=user_id,
        token_jti=token_jti,
        expires_at=expire
    )

    db.add(access_token_record)
    db.commit()

    return token


def record_login_attempt(email: str, db: Session, successful: bool):
    if successful:
        db.query(models.LoginAttempt).filter(
            models.LoginAttempt.email == email,
            models.LoginAttempt.successful == False
        ).delete(synchronize_session=False)

    attempt = models.LoginAttempt(
        email=email,
        successful=successful
    )

    db.add(attempt)
    db.commit()


def get_recent_failed_attempts(email: str, db: Session):
    cutoff_time = datetime.now(timezone.utc) - timedelta(minutes=15)

    return db.query(models.LoginAttempt).filter(
        models.LoginAttempt.email == email,
        models.LoginAttempt.successful == False,
        models.LoginAttempt.attempted_at >= cutoff_time
    ).count()


def create_refresh_token():
    return secrets.token_urlsafe(64)


def hash_refresh_token(token: str):
    return hashlib.sha256(token.encode()).hexdigest()


def create_and_store_refresh_token(
    user_id: int,
    db: Session,
    family_id: str = None
):
    token = create_refresh_token()

    if family_id is None:
        family_id = secrets.token_urlsafe(32)

    expires_at = datetime.now(timezone.utc) + timedelta(days=7)

    refresh_record = models.RefreshToken(
        user_id=user_id,
        token_hash=hash_refresh_token(token),
        family_id=family_id,
        expires_at=expires_at
    )

    db.add(refresh_record)
    db.commit()

    return token, family_id


def create_csrf_token():
    return secrets.token_urlsafe(32)


def set_csrf_cookie(response: Response):
    csrf_token = create_csrf_token()

    response.set_cookie(
        key="csrf_token",
        value=csrf_token,
        httponly=False,
        secure=os.getenv("COOKIE_SECURE", "false").lower() == "true",
        samesite="lax",
        max_age=604800,
        path="/"
    )


def validate_csrf(request: Request):
    origin = request.headers.get("origin")

    allowed_origins = {
        origin.strip()
        for origin in os.getenv(
            "FRONTEND_ORIGINS",
            "http://localhost:5173"
        ).split(",")
        if origin.strip()
    }

    if origin not in allowed_origins:
        raise HTTPException(status_code=403, detail="Invalid request origin")

    csrf_cookie = request.cookies.get("csrf_token")
    csrf_header = request.headers.get("X-CSRF-Token")

    if (
        not csrf_cookie
        or not csrf_header
        or not hmac.compare_digest(csrf_cookie, csrf_header)
    ):
        raise HTTPException(status_code=403, detail="CSRF validation failed")