from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

import models
from database import get_db
from security import get_current_user
from schemas import CommentCreate

router = APIRouter()

@router.get("/documents/{document_id}/comments")
def get_comments(
    document_id: int,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    document = db.query(models.Document).filter(
        models.Document.id == document_id
    ).first()

    if document is None:
        raise HTTPException(status_code=404, detail="Document not found.")

    comments = db.query(models.Comment).filter(
        models.Comment.document_id == document_id
    ).order_by(models.Comment.id.desc()).all()

    result = []

    for comment in comments:
        user = db.query(models.User).filter(
            models.User.id == comment.user_id
        ).first()

        result.append({
            "id": comment.id,
            "text": comment.text,
            "user_id": comment.user_id,
            "name": user.name if user else "Unknown"
        })

    return {"comments": result}

@router.post("/documents/{document_id}/comments")
def create_comment(
    document_id: int,
    comment_data: CommentCreate,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    document = db.query(models.Document).filter(
        models.Document.id == document_id
    ).first()

    if document is None:
        raise HTTPException(status_code=404, detail="Document not found.")

    text = comment_data.text.strip()

    new_comment = models.Comment(
        text=text,
        user_id=current_user.id,
        document_id=document_id
    )

    db.add(new_comment)

    activity = models.UserActivity(
        user_id=current_user.id,
        document_id=document_id,
        activity_type="comment"
    )

    db.add(activity)
    db.commit()
    db.refresh(new_comment)

    return {
        "id": new_comment.id,
        "text": new_comment.text,
        "user_id": current_user.id,
        "name": current_user.name
    }

@router.delete("/documents/{document_id}/comments/{comment_id}")
def delete_comment(
    document_id: int,
    comment_id: int,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    comment = db.query(models.Comment).filter(
        models.Comment.id == comment_id,
        models.Comment.document_id == document_id
    ).first()

    if comment is None:
        raise HTTPException(
            status_code=404,
            detail="Comment not found."
        )

    if comment.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="You cannot delete this comment."
        )

    db.delete(comment)
    db.commit()

    return {"message": "Comment deleted successfully."}

@router.post("/documents/{document_id}/save")
def save_document(
    document_id: int,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    document = db.query(models.Document).filter(
        models.Document.id == document_id
    ).first()

    if document is None:
        raise HTTPException(status_code=404, detail="Document not found.")

    existing_save = db.query(models.SavedDocument).filter(
        models.SavedDocument.user_id == current_user.id,
        models.SavedDocument.document_id == document_id
    ).first()

    if existing_save:
        return {"message": "Document already saved."}

    saved_document = models.SavedDocument(
        user_id=current_user.id,
        document_id=document_id
    )

    db.add(saved_document)

    activity = models.UserActivity(
        user_id=current_user.id,
        document_id=document_id,
        activity_type="save"
    )

    db.add(activity)
    db.commit()

    return {"message": "Document saved successfully."}

@router.delete("/documents/{document_id}/save")
def unsave_document(
    document_id: int,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    saved_document = db.query(models.SavedDocument).filter(
        models.SavedDocument.user_id == current_user.id,
        models.SavedDocument.document_id == document_id
    ).first()

    if saved_document is None:
        raise HTTPException(
            status_code=404,
            detail="Saved document not found."
        )

    db.delete(saved_document)
    db.commit()

    return {"message": "Document removed from saved documents."}

@router.get("/documents/saved")
def get_saved_documents(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    saved_documents = db.query(models.SavedDocument).filter(
        models.SavedDocument.user_id == current_user.id
    ).all()

    document_ids = [item.document_id for item in saved_documents]

    documents = db.query(models.Document).filter(
        models.Document.id.in_(document_ids)
    ).all()

    return {
        "documents": [
            {
                "id": document.id,
                "title": document.title,
                "subject": document.subject
            }
            for document in documents
        ]
    }