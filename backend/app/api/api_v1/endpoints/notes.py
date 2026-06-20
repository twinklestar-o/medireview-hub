import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app import models, schemas
from app.api import deps
from app.db.session import get_db
from app.services import audit_service

router = APIRouter()

@router.get("/{case_id}", response_model=list[schemas.CaseNote])
def read_notes(
    case_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user),
):
    case = db.query(models.Case).filter(models.Case.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    
    # RBAC check
    if current_user.role == models.UserRole.REVIEWER and case.assigned_reviewer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")
        
    return db.query(models.CaseNote).filter(models.CaseNote.case_id == case_id).all()

@router.post("/{case_id}", response_model=schemas.CaseNote)
def create_note(
    case_id: str,
    note_in: schemas.CaseNoteCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user),
):
    case = db.query(models.Case).filter(models.Case.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
        
    if current_user.role == models.UserRole.REVIEWER and case.assigned_reviewer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")
        
    db_note = models.CaseNote(
        **note_in.dict(),
        case_id=case_id,
        author_id=current_user.id
    )
    db.add(db_note)
    
    # Audit log
    audit_service.log_action(
        db, current_user.id, "NOTE_CREATED", "case_note", str(db_note.id),
        case_id=uuid.UUID(case_id), new_value=note_in.content
    )
    
    db.commit()
    db.refresh(db_note)
    return db_note
