from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

import models
from database import get_db
from security import get_current_user, get_current_admin


from schemas import ReportCreate, ReportStatusUpdate


router = APIRouter()


@router.post("/reports")
def create_report(
    report_data: ReportCreate,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if report_data.target_type == "document":
        target = db.query(models.Document).filter(
            models.Document.id == report_data.target_id
        ).first()
    else:
        target = db.query(models.Comment).filter(
            models.Comment.id == report_data.target_id
        ).first()

    if target is None:
        raise HTTPException(status_code=404, detail="Reported content not found.")

    existing_report = db.query(models.Report).filter(
        models.Report.reporter_id == current_user.id,
        models.Report.target_type == report_data.target_type,
        models.Report.target_id == report_data.target_id
    ).first()

    if existing_report:
        raise HTTPException(
            status_code=409,
            detail="You have already reported this content."
        )

    new_report = models.Report(
        reporter_id=current_user.id,
        target_type=report_data.target_type,
        target_id=report_data.target_id,
        reason=report_data.reason.strip(),
        description=report_data.description.strip() if report_data.description else None,
        status="pending"
    )

    db.add(new_report)
    db.commit()
    db.refresh(new_report)

    return {
        "message": "Report submitted successfully.",
        "report_id": new_report.id,
        "status": new_report.status
    }

@router.get("/admin/analytics")
def get_admin_analytics(
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    total_users = db.query(models.User).count()
    total_documents = db.query(models.Document).count()

    total_downloads = db.query(
        func.sum(models.Document.downloads)
    ).scalar() or 0

    total_ratings = db.query(models.Rating).count()
    total_comments = db.query(models.Comment).count()
    total_saved_documents = db.query(
        models.SavedDocument
    ).count()

    total_uploads = db.query(
        models.UserActivity
    ).filter(
        models.UserActivity.activity_type == "upload"
    ).count()

    total_activities = db.query(
        models.UserActivity
    ).count()

    active_users = db.query(
        func.count(
            func.distinct(models.UserActivity.user_id)
        )
    ).scalar() or 0

    active_users_data = db.query(
        models.User.id,
        models.User.name,
        models.User.email,
        func.count(models.UserActivity.id).label("activity_count")
    ).join(
        models.UserActivity,
        models.User.id == models.UserActivity.user_id
    ).group_by(
        models.User.id,
        models.User.name,
        models.User.email
    ).order_by(
        func.count(models.UserActivity.id).desc()
    ).limit(5).all()

    most_active_users = [
        {
            "user_id": user.id,
            "name": user.name,
            "email": user.email,
            "activity_count": user.activity_count
        }
        for user in active_users_data
    ]

    popular_documents_data = db.query(
        models.Document.id,
        models.Document.title,
        models.Document.downloads
    ).order_by(
        models.Document.downloads.desc()
    ).limit(5).all()

    most_popular_documents = [
        {
            "document_id": document.id,
            "title": document.title,
            "downloads": document.downloads
        }
        for document in popular_documents_data
    ]

    activity_trends_data = db.query(
        func.date(
            models.UserActivity.created_at
        ).label("activity_date"),
        func.count(
            models.UserActivity.id
        ).label("activity_count")
    ).group_by(
        func.date(models.UserActivity.created_at)
    ).order_by(
        func.date(models.UserActivity.created_at).desc()
    ).limit(7).all()

    activity_trends = [
        {
            "date": str(item.activity_date),
            "count": item.activity_count
        }
        for item in reversed(activity_trends_data)
    ]

    return {
        "total_users": total_users,
        "total_documents": total_documents,
        "total_downloads": total_downloads,
        "total_uploads": total_uploads,
        "total_ratings": total_ratings,
        "total_comments": total_comments,
        "total_saved_documents": total_saved_documents,
        "total_activities": total_activities,
        "active_users": active_users,
        "most_active_users": most_active_users,
        "most_popular_documents": most_popular_documents,
        "activity_trends": activity_trends
    }

@router.get("/admin/reports")
def get_admin_reports(
    status: str | None = None,
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    query = db.query(models.Report)

    if status:
        allowed_statuses = [
            "pending",
            "reviewed",
            "resolved",
            "rejected"
        ]

        if status not in allowed_statuses:
            raise HTTPException(
                status_code=400,
                detail="Invalid report status."
            )

        query = query.filter(
            models.Report.status == status
        )

    reports = query.order_by(
        models.Report.created_at.desc()
    ).all()

    result = []

    for report in reports:
        reporter = db.query(models.User).filter(
            models.User.id == report.reporter_id
        ).first()

        target = None
        target_title = None
        target_owner = None
        target_document_id = None

        if report.target_type == "document":
            target = db.query(models.Document).filter(
                models.Document.id == report.target_id
            ).first()

            if target:
                target_title = target.title

                owner = db.query(models.User).filter(
                    models.User.id == target.user_id
                ).first()

                target_owner = owner.name if owner else "Unknown"

        elif report.target_type == "comment":
            target = db.query(models.Comment).filter(
                models.Comment.id == report.target_id
            ).first()

            if target:
                target_title = target.text
                target_document_id = target.document_id

                owner = db.query(models.User).filter(
                    models.User.id == target.user_id
                ).first()

                target_owner = owner.name if owner else "Unknown"

        result.append({
            "id": report.id,
            "reporter_id": report.reporter_id,
            "reporter_name": reporter.name if reporter else "Unknown",
            "target_type": report.target_type,
            "target_id": report.target_id,
            "target_document_id": target_document_id,
            "target_content": target_title,
            "target_owner": target_owner,
            "reason": report.reason,
            "description": report.description,
            "status": report.status,
            "created_at": report.created_at
        })

    return {
        "total_reports": len(result),
        "reports": result
    }

@router.get("/admin/activities")
def get_admin_activities(
    activity_type: str | None = None,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin)
):
    query = db.query(models.UserActivity)

    if activity_type:
        allowed_types = [
            "upload",
            "download",
            "rating",
            "comment",
            "save"
        ]

        if activity_type not in allowed_types:
            raise HTTPException(
                status_code=400,
                detail="Invalid activity type."
            )

        query = query.filter(
            models.UserActivity.activity_type == activity_type
        )

    activities = query.order_by(
        models.UserActivity.created_at.desc()
    ).limit(100).all()

    result = []

    for activity in activities:
        user = db.query(models.User).filter(
            models.User.id == activity.user_id
        ).first()

        document = None

        if activity.document_id:
            document = db.query(models.Document).filter(
                models.Document.id == activity.document_id
            ).first()

        result.append({
            "id": activity.id,
            "user_id": activity.user_id,
            "user_name": user.name if user else "Unknown",
            "user_email": user.email if user else "Unknown",
            "activity_type": activity.activity_type,
            "document_id": activity.document_id,
            "document_title": document.title if document else None,
            "created_at": activity.created_at
        })

    return {
        "total_activities": len(result),
        "activities": result
    }

@router.patch("/admin/reports/{report_id}")
def update_report_status(
    report_id: int,
    status_data: ReportStatusUpdate,
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    report = db.query(models.Report).filter(
        models.Report.id == report_id
    ).first()

    if report is None:
        raise HTTPException(
            status_code=404,
            detail="Report not found."
        )

    report.status = status_data.status

    db.commit()
    db.refresh(report)

    return {
        "message": "Report status updated successfully.",
        "report_id": report.id,
        "status": report.status
    }

@router.get("/admin/users")
def get_all_users(
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    users = db.query(models.User).order_by(
        models.User.id.desc()
    ).all()

    return [
        {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "department": user.department,
            "year": user.year,
            "college": user.college,
            "role": user.role,
            "is_active": user.is_active
        }
        for user in users
    ]


@router.patch("/admin/users/{user_id}/status")
def update_user_status(
    user_id: int,
    is_active: bool,
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    user = db.query(models.User).filter(
        models.User.id == user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if user.id == current_admin.id and not is_active:
        raise HTTPException(
            status_code=400,
            detail="You cannot deactivate your own account."
        )

    user.is_active = is_active
    db.commit()

    return {
        "message": "User status updated successfully",
        "user_id": user.id,
        "is_active": user.is_active
    }

@router.patch("/admin/users/{user_id}/role")
def update_user_role(
    user_id: int,
    role: str,
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    if role not in ["student", "admin"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid role. Allowed roles: student, admin."
        )

    user = db.query(models.User).filter(
        models.User.id == user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if user.id == current_admin.id and role != "admin":
        raise HTTPException(
            status_code=400,
            detail="You cannot remove your own admin role."
        )

    user.role = role
    db.commit()

    return {
        "message": "User role updated successfully",
        "user_id": user.id,
        "role": user.role
    }