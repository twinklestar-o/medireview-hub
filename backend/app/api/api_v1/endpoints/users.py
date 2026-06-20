from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import models, schemas
from app.api import deps
from app.core import security
from app.db.session import get_db

router = APIRouter()

@router.get("/", response_model=List[schemas.User])
def read_users(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: models.User = Depends(deps.RoleChecker([models.UserRole.ADMIN])),
) -> Any:
    """
    Retrieve users. Only Admin.
    """
    users = db.query(models.User).offset(skip).limit(limit).all()
    return users

@router.get("/reviewers", response_model=List[schemas.User])
def read_reviewers(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.RoleChecker([models.UserRole.ADMIN, models.UserRole.SUPERVISOR])),
) -> Any:
    """
    Retrieve reviewers. Admin and Supervisor only.
    """
    reviewers = db.query(models.User).filter(models.User.role == models.UserRole.REVIEWER).all()
    return reviewers


@router.post("/", response_model=schemas.User)
def create_user(
    *,
    db: Session = Depends(get_db),
    user_in: schemas.UserCreate,
    current_user: models.User = Depends(deps.RoleChecker([models.UserRole.ADMIN])),
) -> Any:
    """
    Create new user. Only Admin.
    """
    user = db.query(models.User).filter(models.User.email == user_in.email).first()
    if user:
        raise HTTPException(
            status_code=400,
            detail="The user with this email already exists in the system.",
        )
    
    db_user = models.User(
        email=user_in.email,
        password_hash=security.get_password_hash(user_in.password),
        full_name=user_in.full_name,
        role=user_in.role,
        department=user_in.department,
        is_active=user_in.is_active,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    # Generate audit log entry here later...
    return db_user

@router.get("/{user_id}", response_model=schemas.User)
def read_user_by_id(
    user_id: str,
    current_user: models.User = Depends(deps.get_current_user),
    db: Session = Depends(get_db),
) -> Any:
    """
    Get a specific user by id.
    """
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user != current_user and current_user.role != models.UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Forbidden")
    return user
