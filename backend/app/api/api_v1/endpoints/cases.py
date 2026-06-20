from datetime import datetime
from typing import Any, List, Optional

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app import models, schemas
from app.api import deps
from app.db.session import get_db
from app.services import case_service

router = APIRouter()

@router.get("/", response_model=List[schemas.Case])
def read_cases(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None,
    priority: Optional[str] = None,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Retrieve cases.
    Reviewers see only assigned cases. Admin and Supervisor see all.
    """
    query = db.query(models.Case)
    
    if current_user.role == models.UserRole.REVIEWER:
        query = query.filter(models.Case.assigned_reviewer_id == current_user.id)
    
    if status:
        query = query.filter(models.Case.status == status)
    if priority:
        query = query.filter(models.Case.priority == priority)
        
    cases = query.offset(skip).limit(limit).all()
    return cases

@router.post("/", response_model=schemas.Case)
def create_case(
    *,
    db: Session = Depends(get_db),
    case_in: schemas.CaseCreate,
    current_user: models.User = Depends(deps.RoleChecker([models.UserRole.ADMIN, models.UserRole.SUPERVISOR])),
) -> Any:
    """
    Create new case.
    """
    case_number = case_service.generate_case_number(db)
    db_obj = models.Case(
        **case_in.dict(),
        case_number=case_number,
        status=models.CaseStatus.PENDING_ASSIGNMENT,
        created_by_id=current_user.id,
    )
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@router.get("/{id}", response_model=schemas.Case)
def read_case(
    *,
    db: Session = Depends(get_db),
    id: str,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Get case by ID.
    """
    case = db.query(models.Case).filter(models.Case.id == id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    if (
        current_user.role == models.UserRole.REVIEWER 
        and case.assigned_reviewer_id != current_user.id
    ):
        raise HTTPException(status_code=403, detail="Not enough permissions")
from app.services import case_service, audit_service

# ... (previous endpoints) ...

@router.patch("/{id}/assign")
def assign_case(
    *,
    db: Session = Depends(get_db),
    id: str,
    assign_in: schemas.CaseAssignmentCreate, # Need to define this
    current_user: models.User = Depends(deps.RoleChecker([models.UserRole.ADMIN, models.UserRole.SUPERVISOR])),
) -> Any:
    case = db.query(models.Case).filter(models.Case.id == id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
        
    old_reviewer_id = case.assigned_reviewer_id
    case.assigned_reviewer_id = assign_in.reviewer_id
    case.status = models.CaseStatus.ASSIGNED
    
    # Assignment history
    assignment = models.CaseAssignment(
        case_id=case.id,
        assigned_to_id=assign_in.reviewer_id,
        assigned_by_id=current_user.id,
        reason=assign_in.reason,
    )
    db.add(assignment)
    
    # Audit log
    audit_service.log_action(
        db, current_user.id, "CASE_ASSIGNED", "case", str(case.id),
        case_id=case.id, previous_value=str(old_reviewer_id), new_value=str(assign_in.reviewer_id)
    )
    
    # Notification
    notification = models.Notification(
        user_id=assign_in.reviewer_id,
        title="New Case Assigned",
        message=f"Case {case.case_number} has been assigned to you.",
        type="CASE_ASSIGNED",
        related_case_id=case.id
    )
    db.add(notification)
    
    db.commit()
    db.refresh(case)
    return case

@router.patch("/{id}/status")
def update_case_status(
    *,
    db: Session = Depends(get_db),
    id: str,
    status_in: schemas.CaseStatusUpdate, # Need to define
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    case = db.query(models.Case).filter(models.Case.id == id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    
    # RBAC check for status update
    if current_user.role == models.UserRole.REVIEWER and case.assigned_reviewer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update this case")
    
    if not case_service.validate_status_transition(case.status, status_in.status):
        raise HTTPException(status_code=400, detail=f"Invalid status transition from {case.status} to {status_in.status}")
        
    old_status = case.status
    case.status = status_in.status
    if status_in.status == models.CaseStatus.COMPLETED:
        case.completed_at = datetime.utcnow()
        
    audit_service.log_action(
        db, current_user.id, "CASE_STATUS_CHANGED", "case", str(case.id),
        case_id=case.id, previous_value=old_status, new_value=status_in.status
    )
    
    db.commit()
    db.refresh(case)
    return case
