from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pwdlib import PasswordHash
from pydantic import BaseModel, Field
from fastapi_mail import FastMail, MessageSchema
from fastapi_mail import MessageType
import secrets
import hashlib
from email_config import conf
from services.storage_service import is_cloud_file, delete_file

import os
from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv

from database import engine, Base, get_db
import models

from schemas import (
    ForgotPasswordRequest,
    ResetPasswordRequest,
)

from security import (
    get_current_admin,
    validate_csrf,
)

from routers.admin import router as admin_router
from routers.auth import router as auth_router
from routers.profile import router as profile_router
from routers.documents import router as documents_router
from routers.interactions import router as interactions_router
from routers.notifications import router as notifications_router
from routers.ai import router as ai_router

load_dotenv()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
if not JWT_SECRET_KEY:
    raise RuntimeError("JWT_SECRET_KEY environment variable is not set")
JWT_ALGORITHM = "HS256"

app = FastAPI()
app.include_router(admin_router)
app.include_router(auth_router)
app.include_router(profile_router)
app.include_router(documents_router)
app.include_router(interactions_router)
app.include_router(notifications_router)
app.include_router(ai_router)

@app.middleware("http")
async def csrf_protection(request: Request, call_next):

    if request.method in ["POST", "PUT", "PATCH", "DELETE"]:

        origin = request.headers.get("origin")

        allowed_origins = {
                "http://localhost:5173",
            }
            
        frontend_url = os.getenv("FRONTEND_URL", "").rstrip("/")
            
        if frontend_url:
                allowed_origins.add(frontend_url)

        if origin not in allowed_origins:
            return JSONResponse(
                status_code=403,
                content={"detail": "Invalid request origin"}
            )

        if request.url.path != "/login":

            has_auth_cookie = (
                request.cookies.get("access_token")
                or request.cookies.get("refresh_token")
            )

            if has_auth_cookie:
                try:
                    validate_csrf(request)
                except HTTPException as exc:
                    return JSONResponse(
                        status_code=exc.status_code,
                        content={"detail": exc.detail}
                    )

    return await call_next(request)

@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)


    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; "
        "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; "
        "img-src 'self' data: blob: https://fastapi.tiangolo.com; "
        "font-src 'self' data: https://cdn.jsdelivr.net; "
        "connect-src 'self' blob: http://localhost:8000 http://localhost:5173 ws://localhost:5173; "
        "object-src 'none'; "
        "base-uri 'self'; "
        "frame-ancestors 'none'; "
        "form-action 'self';"
    )


    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"

    return response

class CommentCreate(BaseModel):
    text: str

class ReportCreate(BaseModel):
    target_type: str = Field(
        pattern="^(document|comment)$"
    )

    target_id: int = Field(gt=0)

    reason: str = Field(
        min_length=3,
        max_length=100
    )

    description: str | None = Field(
        default=None,
        max_length=1000
    )

class ReportStatusUpdate(BaseModel):
    status: str = Field(
        pattern="^(reviewed|resolved|rejected)$"
    )



FRONTEND_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition"],
)



password_hash = PasswordHash.recommended()

from fastapi.responses import JSONResponse

Base.metadata.create_all(bind=engine)


@app.get("/")
def home():
    return {"message": "Academic Hub Backend is Running"}

@app.delete("/admin/documents/{document_id}")
def admin_delete_document(
    document_id: int,
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    document = db.query(models.Document).filter(
        models.Document.id == document_id
    ).first()

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    file_path = document.file_path
    subject_id = document.subject_id

    try:
        # Get all comments belonging to this document
        comment_ids = [
            comment.id
            for comment in db.query(models.Comment.id).filter(
                models.Comment.document_id == document_id
            ).all()
        ]

        # Preserve report history and mark related reports resolved
        db.query(models.Report).filter(
            models.Report.target_type == "document",
            models.Report.target_id == document_id
        ).update(
            {"status": "resolved"},
            synchronize_session=False
        )

        if comment_ids:
            db.query(models.Report).filter(
                models.Report.target_type == "comment",
                models.Report.target_id.in_(comment_ids)
            ).update(
                {"status": "resolved"},
                synchronize_session=False
            )

        db.delete(document)
        db.flush()
        
        if subject_id is not None:
            remaining_document = db.query(models.Document).filter(
                models.Document.subject_id == subject_id
            ).first()
        
            if remaining_document is None:
                subject_record = db.query(models.Subject).filter(
                    models.Subject.id == subject_id
                ).first()
        
                if subject_record:
                    db.delete(subject_record)
        
        db.commit()

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not moderate document."
        )

    try:
        if is_cloud_file(file_path):
            delete_file(file_path)
        elif os.path.exists(file_path):
            os.remove(file_path)
    except Exception as storage_error:
        print(f"Could not remove uploaded file: {storage_error}")

    return {
        "message": "Document removed successfully by admin."
    }

@app.delete("/admin/comments/{comment_id}")
def admin_delete_comment(
    comment_id: int,
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    comment = db.query(models.Comment).filter(
        models.Comment.id == comment_id
    ).first()

    if comment is None:
        raise HTTPException(
            status_code=404,
            detail="Comment not found."
        )

    try:
        # Preserve report history
        db.query(models.Report).filter(
            models.Report.target_type == "comment",
            models.Report.target_id == comment_id,
            models.Report.status.in_(["pending", "reviewed"])
        ).update(
            {"status": "resolved"},
            synchronize_session=False
        )

        db.delete(comment)
        db.commit()

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not moderate comment."
        )

    return {
        "message": "Comment removed successfully by admin."
    }

@app.post("/forgot-password")
async def forgot_password(
    request: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):
    user = db.query(models.User).filter(
        models.User.email == request.email
    ).first()

    # Do not reveal whether an email is registered
    if user is None:
        return {
            "message": "If this email is registered, a password reset link will be sent."
        }

    # Invalidate previous unused reset tokens
    db.query(models.PasswordResetToken).filter(
        models.PasswordResetToken.user_id == user.id,
        models.PasswordResetToken.is_used == False
    ).update({"is_used": True})

    # Generate a secure reset token
    reset_token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(
        reset_token.encode()
    ).hexdigest()

    reset_record = models.PasswordResetToken(
        user_id=user.id,
        token_hash=token_hash,
        expires_at=datetime.now(timezone.utc).replace(tzinfo=None)
        + timedelta(minutes=30),
        is_used=False
    )

    db.add(reset_record)
    db.commit()

    reset_link = (
        f"{os.getenv('FRONTEND_URL')}/reset-password"
        f"?token={reset_token}"
    )

    message = MessageSchema(
        subject="Academic Hub - Password Reset",
        recipients=[user.email],
        body=f"""
            <h2>Password Reset Request</h2>
            <p>You requested to reset your Academic Hub password.</p>
            <p>
                <a href="{reset_link}">Reset My Password</a>
            </p>
            <p>This link expires in 30 minutes and can only be used once.</p>
            <p>If you did not request this, ignore this email.</p>
        """,
        subtype=MessageType.html
    )

    fm = FastMail(conf)
    await fm.send_message(message)

    return {
        "message": "If this email is registered, a password reset link will be sent."
    }


@app.post("/reset-password")
def reset_password(
    request: ResetPasswordRequest,
    db: Session = Depends(get_db)
):
    # Hash the token received from the frontend
    token_hash = hashlib.sha256(
        request.token.encode()
    ).hexdigest()

    reset_record = db.query(
        models.PasswordResetToken
    ).filter(
        models.PasswordResetToken.token_hash == token_hash,
        models.PasswordResetToken.is_used == False
    ).first()

    # Reject invalid or already-used tokens
    if reset_record is None:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired reset link."
        )

    # Check token expiry
    current_time = datetime.now(timezone.utc).replace(tzinfo=None)

    if reset_record.expires_at <= current_time:
        reset_record.is_used = True
        db.commit()

        raise HTTPException(
            status_code=400,
            detail="Invalid or expired reset link."
        )

    # Find the user
    user = db.query(models.User).filter(
        models.User.id == reset_record.user_id
    ).first()

    if user is None:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired reset link."
        )

    # Update the password using the existing hashing system
    user.password = password_hash.hash(request.new_password)

    # Mark this token as used
    reset_record.is_used = True

    # Invalidate other reset tokens belonging to this user
    db.query(models.PasswordResetToken).filter(
        models.PasswordResetToken.user_id == user.id,
        models.PasswordResetToken.is_used == False
    ).update({"is_used": True})

    db.commit()

    return {
        "message": "Password reset successful. Please log in with your new password."
    }