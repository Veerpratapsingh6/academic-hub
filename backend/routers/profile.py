
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, distinct
from pydantic import BaseModel

import models
from database import get_db
from security import get_current_user


router = APIRouter()


class ProfileUpdate(BaseModel):
    name: str
    department: str | None = None
    year: str | None = None
    college: str | None = None


@router.get("/profile")
def profile(current_user=Depends(get_current_user)):
    return {
        "message": "Authenticated user profile",
        "user": {
            "id": current_user.id,
            "name": current_user.name,
            "email": current_user.email,
            "department": current_user.department,
            "year": current_user.year,
            "college": current_user.college
        }
    }


@router.put("/profile")
def update_profile(
    profile_data: ProfileUpdate,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    name = profile_data.name.strip()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Name cannot be empty."
        )

    current_user.name = name

    current_user.department = (
        profile_data.department.strip()
        if profile_data.department and profile_data.department.strip()
        else None
    )

    current_user.year = (
        profile_data.year.strip()
        if profile_data.year and profile_data.year.strip()
        else None
    )

    current_user.college = (
        profile_data.college.strip()
        if profile_data.college and profile_data.college.strip()
        else None
    )

    db.commit()
    db.refresh(current_user)

    return {
        "message": "Profile updated successfully",
        "user": {
            "id": current_user.id,
            "name": current_user.name,
            "email": current_user.email,
            "department": current_user.department,
            "year": current_user.year,
            "college": current_user.college
        }
    }


@router.get("/dashboard/stats")
def get_dashboard_stats(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    uploaded_count = db.query(models.Document).filter(
        models.Document.user_id == current_user.id
    ).count()

    saved_count = db.query(models.SavedDocument).filter(
        models.SavedDocument.user_id == current_user.id
    ).count()

    comments_count = db.query(models.Comment).filter(
        models.Comment.user_id == current_user.id
    ).count()

    contributions_count = uploaded_count + comments_count

    return {
        "uploaded_documents": uploaded_count,
        "saved_documents": saved_count,
        "contributions": contributions_count
    }


@router.get("/home/stats")
def get_home_stats(db: Session = Depends(get_db)):
    resources_count = db.query(models.Document).count()

    students_count = db.query(models.User).count()

    departments_count = db.query(
        func.count(distinct(func.trim(models.User.department)))
    ).filter(
        models.User.department.isnot(None),
        func.trim(models.User.department) != ""
    ).scalar()

    return {
        "resources": resources_count,
        "students": students_count,
        "departments": departments_count
    }
