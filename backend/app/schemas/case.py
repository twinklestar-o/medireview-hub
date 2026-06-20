from datetime import datetime
from typing import Any, List, Optional
import uuid
from pydantic import BaseModel
from .user import User

class Msg(BaseModel):
    msg: str

# Case Schemas
class CaseBase(BaseModel):
    title: Optional[str] = None
    patient_code: Optional[str] = None
    case_type: Optional[str] = None
    requested_service: Optional[str] = None
    source_organization: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[Any] = None # Enums will be handled

class CaseCreate(CaseBase):
    title: str
    patient_code: str
    case_type: str
    requested_service: str
    priority: str
    due_date: datetime
    description: str

class CaseUpdate(CaseBase):
    status: Optional[str] = None
    due_date: Optional[datetime] = None

class CaseInDBBase(CaseBase):
    id: uuid.UUID
    case_number: str
    status: str
    created_by_id: uuid.UUID
    assigned_reviewer_id: Optional[uuid.UUID] = None
    due_date: datetime
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class Case(CaseInDBBase):
    creator: Optional[User] = None
    assigned_reviewer: Optional[User] = None

class CaseAssignmentCreate(BaseModel):
    reviewer_id: uuid.UUID
    reason: Optional[str] = None

class CaseStatusUpdate(BaseModel):
    status: str
    reason: Optional[str] = None

