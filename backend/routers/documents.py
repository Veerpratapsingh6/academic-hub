import io
import os
import re
import uuid
import zipfile
import mimetypes

from typing import Literal

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form,
    BackgroundTasks,
)
from fastapi.responses import FileResponse, Response
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel, Field

import models
from database import get_db
from security import get_current_user
from schemas import DocumentUpdate, RatingCreate

from services.storage_service import upload_bytes, download_file, delete_file, is_cloud_file

from services.document_processing import (
    process_document_background,
    semantic_search,
)

router = APIRouter()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


class AskGeminiRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)


def is_valid_docx(content: bytes) -> bool:
    try:
        with zipfile.ZipFile(io.BytesIO(content)) as docx:
            files = docx.infolist()

            total_uncompressed_size = sum(
                file.file_size for file in files
            )

            if total_uncompressed_size > 200 * 1024 * 1024:
                return False

            if any(file.file_size > 50 * 1024 * 1024 for file in files):
                return False

            filenames = {file.filename for file in files}

            return (
                "[Content_Types].xml" in filenames
                and "word/document.xml" in filenames
            )

    except (zipfile.BadZipFile, OSError):
        return False


@router.get("/documents/{document_id}/rating")
def get_document_rating(
    document_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    document = db.query(models.Document).filter(
        models.Document.id == document_id
    ).first()

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    ratings = db.query(models.Rating).filter(
        models.Rating.document_id == document_id
    )

    average_rating = ratings.with_entities(
        func.avg(models.Rating.rating)
    ).scalar()

    total_ratings = ratings.count()

    user_rating = ratings.filter(
        models.Rating.user_id == current_user.id
    ).with_entities(
        models.Rating.rating
    ).scalar()

    return {
        "average_rating": round(float(average_rating), 1) if average_rating is not None else 0,
        "total_ratings": total_ratings,
        "user_rating": user_rating
    }


@router.post("/documents/{document_id}/rating")
def submit_document_rating(
    document_id: int,
    rating_data: RatingCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    document = db.query(models.Document).filter(
        models.Document.id == document_id
    ).first()

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    existing_rating = db.query(models.Rating).filter(
        models.Rating.document_id == document_id,
        models.Rating.user_id == current_user.id
    ).first()

    if existing_rating:
        existing_rating.rating = rating_data.rating
    else:
        new_rating = models.Rating(
            user_id=current_user.id,
            document_id=document_id,
            rating=rating_data.rating
        )
        db.add(new_rating)

    activity = models.UserActivity(
        user_id=current_user.id,
        document_id=document_id,
        activity_type="rating"
    )

    db.add(activity)
    db.commit()

    return {
        "message": "Rating saved successfully",
        "rating": rating_data.rating
    }

@router.post("/documents/upload")
def upload_document(
    background_tasks: BackgroundTasks,
    title: str = Form(...),
    department_id: int = Form(...),
    semester_id: int = Form(...),
    subject: str = Form(...),
    description: str = Form(...),
    file: UploadFile = File(...),
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Validate department
    department = db.query(models.Department).filter(
        models.Department.id == department_id
    ).first()

    if not department:
        raise HTTPException(
            status_code=404,
            detail="Department not found."
        )

    # Validate semester belongs to department
    semester = db.query(models.Semester).filter(
        models.Semester.id == semester_id,
        models.Semester.department_id == department_id
    ).first()

    if not semester:
        raise HTTPException(
            status_code=400,
            detail="Invalid semester for this department."
        )

    if not subject.strip():
        raise HTTPException(
            status_code=400,
            detail="Please enter a subject."
        )
    
    subject_record = db.query(models.Subject).filter(
        models.Subject.semester_id == semester_id,
        models.Subject.name.ilike(subject.strip())
    ).first()
    
    if not subject_record:
        subject_record = models.Subject(
            semester_id=semester_id,
            name=subject.strip()
        )
        db.add(subject_record)

    allowed_extensions = {".pdf", ".doc", ".docx"}

    file_extension = os.path.splitext(file.filename)[1].lower()

    mime_type, _ = mimetypes.guess_type(file.filename)

    allowed_mime_types = {
        ".pdf": "application/pdf",
        ".doc": "application/msword",
        ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    }

    if file_extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Only PDF, DOC, and DOCX files are allowed."
        )

    if mime_type != allowed_mime_types.get(file_extension):
        raise HTTPException(
            status_code=400,
            detail="Invalid file type."
        )

    if not title.strip() or not description.strip():
        raise HTTPException(
            status_code=400,
            detail="All fields are required."
        )

    try:
        file_content = file.file.read(50 * 1024 * 1024 + 1)

        if len(file_content) > 50 * 1024 * 1024:
            raise HTTPException(
                status_code=400,
                detail="File size must not exceed 50 MB."
            )

        file_signatures = {
            ".pdf": lambda content: content.startswith(b"%PDF-"),
            ".doc": lambda content: content.startswith(
                bytes.fromhex("D0CF11E0A1B11AE1")
            ),
            ".docx": is_valid_docx
        }

        if not file_signatures[file_extension](file_content):
            raise HTTPException(
                status_code=400,
                detail="File content does not match the selected file type."
            )

        file_path = upload_bytes(file.filename, file_content)
        
        try:
            db.flush()
        
            new_document = models.Document(
                title=title.strip(),
                subject=subject_record.name,
                subject_id=subject_record.id,
                description=description.strip(),
                file_path=file_path,
                user_id=current_user.id
            )
        
            db.add(new_document)
            db.flush()


            activity = models.UserActivity(
                user_id=current_user.id,
                document_id=new_document.id,
                activity_type="upload"
            )
            
            db.add(activity)

            department_users = db.query(models.User).filter(
                models.User.department == department.name,
                models.User.id != current_user.id
            ).all()
            
            for user in department_users:
                notification = models.Notification(
                    user_id=user.id,
                    title="New Document Uploaded",
                    message=f"{current_user.name} uploaded '{new_document.title}' in your department.",
                    type="new_document"
                )
                db.add(notification)
            db.commit()
            db.refresh(new_document)

        except Exception:
            db.rollback()

            if file_path.startswith("supabase://"):
                try:
                    delete_file(file_path)
                except Exception as storage_error:
                    print(f"Could not delete uploaded file: {storage_error}")

            raise HTTPException(
                status_code=500,
                detail="Could not save document."
            )

        if file_extension == ".pdf":
            background_tasks.add_task(
                process_document_background,
                new_document.id,
                file_path
            )

        return {
            "message": "Document uploaded successfully!",
            "document": {
                "id": new_document.id,
                "title": new_document.title,
                "subject": new_document.subject,
                "subject_id": new_document.subject_id,
                "department_id": department.id,
                "semester_id": semester.id,
                "description": new_document.description,
                "user_id": new_document.user_id
            }
        }

    finally:
        file.file.close()

@router.get("/departments")
def get_departments(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    departments = db.query(models.Department).order_by(
        models.Department.name
    ).all()

    return {
        "departments": [
            {
                "id": department.id,
                "name": department.name
            }
            for department in departments
        ]
    }

@router.get("/departments/{department_id}/semesters")
def get_semesters(
    department_id: int,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    department = db.query(models.Department).filter(
        models.Department.id == department_id
    ).first()

    if not department:
        raise HTTPException(
            status_code=404,
            detail="Department not found."
        )

    semesters = db.query(models.Semester).filter(
        models.Semester.department_id == department_id
    ).all()
    
    semesters.sort(
        key=lambda semester: int(
            "".join(filter(str.isdigit, semester.name)) or 0
        )
    )

    return {
        "semesters": [
            {
                "id": semester.id,
                "name": semester.name
            }
            for semester in semesters
        ]
    }

@router.get("/semesters/{semester_id}/subjects")
def get_subjects(
    semester_id: int,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    semester = db.query(models.Semester).filter(
        models.Semester.id == semester_id
    ).first()

    if not semester:
        raise HTTPException(
            status_code=404,
            detail="Semester not found."
        )

    subjects = db.query(models.Subject).join(
        models.Document,
        models.Document.subject_id == models.Subject.id
    ).filter(
        models.Subject.semester_id == semester_id
    ).distinct().order_by(
        models.Subject.name
    ).all()

    return {
        "subjects": [
            {
                "id": subject.id,
                "name": subject.name
            }
            for subject in subjects
        ]
    }

@router.get("/documents")
def get_documents(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    documents = db.query(models.Document).order_by(
        models.Document.id.desc()
    ).all()

    return {
        "documents": [
            {
                "id": document.id,
                "user_id": document.user_id,
                "title": document.title,
                "subject": document.subject,
                "subject_id": document.subject_id,
                "description": document.description,
                "uploadedBy": db.query(models.User).filter(
                    models.User.id == document.user_id
                ).first().name,
                "file_extension": os.path.splitext(document.file_path)[1].lower(),
                "rating": round(
                                    float(
                                        db.query(func.avg(models.Rating.rating))
                                        .filter(models.Rating.document_id == document.id)
                                        .scalar() or 0
                                    ),
                                    1
                                ),
                "downloads": document.downloads
            }
            for document in documents
        ]
    }

@router.get("/my-uploads")
def get_my_uploads(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    documents = db.query(models.Document).filter(
        models.Document.user_id == current_user.id
    ).order_by(
        models.Document.id.desc()
    ).all()

    return [
        {
            "id": document.id,
            "title": document.title,
            "subject": document.subject,
            "subject_id": document.subject_id,
            "description": document.description,
            "downloads": document.downloads
        }
        for document in documents
    ]

@router.get("/my-activity")
def get_my_activity(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    activities = db.query(models.UserActivity).filter(
        models.UserActivity.user_id == current_user.id
    ).order_by(
        models.UserActivity.created_at.desc()
    ).limit(50).all()

    return [
        {
            "id": activity.id,
            "activity_type": activity.activity_type,
            "document_id": activity.document_id,
            "document_title": (
                db.query(models.Document.title).filter(
                    models.Document.id == activity.document_id
                ).scalar()
                if activity.document_id else None
            ),
            "created_at": activity.created_at
        }
        for activity in activities
    ]

@router.get("/recommendations")
def get_recommendations(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    saved_document_ids = db.query(
        models.SavedDocument.document_id
    ).filter(
        models.SavedDocument.user_id == current_user.id
    ).subquery()

    recommendations = db.query(
        models.Document,
        func.avg(models.Rating.rating).label("avg_rating")
    ).join(
        models.Subject,
        models.Document.subject_id == models.Subject.id
    ).join(
        models.Semester,
        models.Subject.semester_id == models.Semester.id
    ).join(
        models.Department,
        models.Semester.department_id == models.Department.id
    ).outerjoin(
        models.Rating,
        models.Rating.document_id == models.Document.id
    ).filter(
        models.Department.name == current_user.department,
        models.Document.user_id != current_user.id,
        ~models.Document.id.in_(saved_document_ids)
    ).group_by(
        models.Document.id
    ).order_by(
        func.avg(models.Rating.rating).desc().nullslast(),
        models.Document.downloads.desc()
    ).limit(10).all()

    return [
        {
            "id": document.id,
            "title": document.title,
            "subject": document.subject,
            "subject_id": document.subject_id,
            "description": document.description,
            "rating": round(float(avg_rating or 0), 1),
            "downloads": document.downloads
        }
        for document, avg_rating in recommendations
    ]

@router.get("/trending")
def get_trending_resources(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    trending = db.query(
        models.Document,
        func.avg(models.Rating.rating).label("avg_rating")
    ).outerjoin(
        models.Rating,
        models.Rating.document_id == models.Document.id
    ).group_by(
        models.Document.id
    ).order_by(
        models.Document.downloads.desc(),
        func.avg(models.Rating.rating).desc().nullslast()
    ).limit(10).all()

    return [
        {
            "id": document.id,
            "title": document.title,
            "subject": document.subject,
            "description": document.description,
            "rating": round(float(avg_rating or 0), 1),
            "downloads": document.downloads
        }
        for document, avg_rating in trending
    ]

@router.post("/documents/search")
def search_documents(
    request: AskGeminiRequest,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not request.question.strip():
        raise HTTPException(
            status_code=400,
            detail="Search query cannot be empty."
        )

    try:
        results = semantic_search(
            query=request.question.strip(),
            db=db,
            top_k=5
        )

        return {
            "query": request.question,
            "results": [
                {
                    "document_id": chunk.document_id,
                    "document_title": db.query(
                        models.Document.title
                    ).filter(
                        models.Document.id == chunk.document_id
                    ).scalar(),
                    "chunk_index": chunk.chunk_index,
                    "page_number": chunk.page_number,
                    "chunk_text": chunk.chunk_text,
                }
                for chunk in results
            ]
        }

    except Exception as e:
        db.rollback()
        print("Semantic search error:", str(e))
        raise HTTPException(
            status_code=502,
            detail="Could not perform semantic search right now."
        )

@router.put("/documents/{document_id}")
def update_document(
    document_id: int,
    updated_data: DocumentUpdate,
    current_user = Depends(get_current_user),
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

    if document.user_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can only edit your own documents."
        )



    document.title = updated_data.title
    document.subject = updated_data.subject
    document.description = updated_data.description

    db.commit()
    db.refresh(document)

    return {
        "message": "Document updated successfully.",
        "document": {
            "id": document.id,
            "title": document.title,
            "subject": document.subject,
            "description": document.description
        }
    }


@router.delete("/documents/{document_id}")
def delete_document(
    document_id: int,
    current_user = Depends(get_current_user),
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

    if document.user_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can only delete your own documents."
        )

    file_path = document.file_path
    subject_id = document.subject_id


    try:
        db.delete(document)
        db.flush()
        
        # Delete subject if no documents are left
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
            detail="Could not delete document."
        )


    try:
        if is_cloud_file(file_path):
            delete_file(file_path)
        elif os.path.exists(file_path):
            os.remove(file_path)
    except Exception as storage_error:
        print(f"Could not remove uploaded file: {storage_error}")

    return {"message": "Document deleted successfully."}

@router.get("/documents/{document_id}/download")
def download_document(
    document_id: int,
    current_user = Depends(get_current_user),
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

    if is_cloud_file(document.file_path):
        try:
            file_content = download_file(document.file_path)
        except Exception:
            raise HTTPException(
                status_code=404,
                detail="File not found."
            )
    else:
        if not os.path.exists(document.file_path):
            raise HTTPException(
                status_code=404,
                detail="File not found."
            )
        with open(document.file_path, "rb") as uploaded_file:
            file_content = uploaded_file.read()

    file_extension = os.path.splitext(document.file_path)[1]

    document.downloads += 1
    activity = models.UserActivity(
        user_id=current_user.id,
        document_id=document.id,
        activity_type="download"
    )
    
    db.add(activity)

    db.commit()
    db.refresh(document)

    return Response(
        content=file_content,
        media_type="application/octet-stream",
        headers={
            "Content-Disposition": (
                f'attachment; filename="{re.sub(r"[^a-zA-Z0-9._ -]", "", document.title)}{file_extension}"'
            )
        }
    )



@router.get("/documents/{document_id}/preview")
def preview_document(
    document_id: int,
    current_user = Depends(get_current_user),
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

    if is_cloud_file(document.file_path):
        try:
            file_content = download_file(document.file_path)
        except Exception:
            raise HTTPException(
                status_code=404,
                detail="File not found."
            )
    else:
        if not os.path.exists(document.file_path):
            raise HTTPException(
                status_code=404,
                detail="File not found."
            )
        with open(document.file_path, "rb") as uploaded_file:
            file_content = uploaded_file.read()

    file_extension = os.path.splitext(document.file_path)[1].lower()

    if file_extension != ".pdf":
        raise HTTPException(
            status_code=400,
            detail="Preview is only available for PDF files."
        )

    return Response(
        content=file_content,
        media_type="application/pdf",
        headers={
            "Content-Disposition": "inline"
        }
    )
