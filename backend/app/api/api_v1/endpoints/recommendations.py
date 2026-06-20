import uuid
from datetime import datetime
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app import models, schemas
from app.api import deps
from app.db.session import get_db
from app.services import audit_service, case_service

router = APIRouter()

@router.post("/{case_id}", response_model=schemas.Recommendation)
def submit_recommendation(
    case_id: str,
    rec_in: schemas.RecommendationCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user),
):
    case = db.query(models.Case).filter(models.Case.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
        
    if case.assigned_reviewer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only assigned reviewer can submit recommendation")
        
    # Check if notes exist (requirement)
    notes_count = db.query(models.CaseNote).filter(models.CaseNote.case_id == case_id).count()
    if notes_count == 0:
        raise HTTPException(status_code=400, detail="Cannot submit recommendation without at least one review note")
        
    if not case_service.validate_status_transition(case.status, models.CaseStatus.REVIEW_SUBMITTED):
        raise HTTPException(status_code=400, detail="Invalid status transition for recommendation")
        
    db_rec = models.ReviewRecommendation(
        **rec_in.dict(),
        case_id=case_id,
        reviewer_id=current_user.id
    )
    db.add(db_rec)
    
    case.status = models.CaseStatus.REVIEW_SUBMITTED
    
    audit_service.log_action(
        db, current_user.id, "RECOMMENDATION_SUBMITTED", "recommendation", str(db_rec.id),
        case_id=uuid.UUID(case_id), new_value=rec_in.recommendation
    )
    
    db.commit()
    db.refresh(db_rec)
    return db_rec

@router.patch("/{id}/supervisor-decision", response_model=schemas.Recommendation)
def supervisor_decision(
    id: str,
    dec_in: schemas.SupervisorDecisionUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.RoleChecker([models.UserRole.SUPERVISOR, models.UserRole.ADMIN])),
):
    rec = db.query(models.ReviewRecommendation).filter(models.ReviewRecommendation.id == id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Recommendation not found")
        
    case = db.query(models.Case).filter(models.Case.id == rec.case_id).first()
    
    rec.supervisor_decision = dec_in.decision
    rec.supervisor_feedback = dec_in.feedback
    rec.decided_at = datetime.utcnow()
    
    if dec_in.decision == models.SupervisorDecision.APPROVED:
        case.status = models.CaseStatus.COMPLETED
        case.completed_at = datetime.utcnow()
    elif dec_in.decision == models.SupervisorDecision.RETURNED:
        case.status = models.CaseStatus.RETURNED
    elif dec_in.decision == models.SupervisorDecision.ESCALATED:
        case.status = models.CaseStatus.ESCALATED
        
    audit_service.log_action(
        db, current_user.id, "FINAL_DECISION_APPROVED" if dec_in.decision == models.SupervisorDecision.APPROVED else "CASE_RETURNED", 
        "recommendation", str(rec.id), case_id=case.id, new_value=dec_in.decision
    )
    
    db.commit()
    db.refresh(rec)
    return rec
