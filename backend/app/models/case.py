import enum
from datetime import datetime
import uuid
from sqlalchemy import Column, String, Enum, Text, ForeignKey, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.db.session import Base

class CasePriority(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    URGENT = "URGENT"

class CaseStatus(str, enum.Enum):
    DRAFT = "DRAFT"
    PENDING_ASSIGNMENT = "PENDING_ASSIGNMENT"
    ASSIGNED = "ASSIGNED"
    IN_REVIEW = "IN_REVIEW"
    NEED_MORE_INFORMATION = "NEED_MORE_INFORMATION"
    REVIEW_SUBMITTED = "REVIEW_SUBMITTED"
    RETURNED = "RETURNED"
    ESCALATED = "ESCALATED"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"

class Case(Base):
    __tablename__ = "cases"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    case_number = Column(String, unique=True, index=True, nullable=False)
    title = Column(String, nullable=False)
    patient_code = Column(String, nullable=False)
    case_type = Column(String, nullable=False)
    requested_service = Column(String, nullable=False)
    source_organization = Column(String, nullable=True)
    priority = Column(Enum(CasePriority), nullable=False)
    status = Column(Enum(CaseStatus), nullable=False)
    
    assigned_reviewer_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    created_by_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    
    description = Column(Text, nullable=False)
    due_date = Column(DateTime, nullable=False)
    completed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    creator = relationship("User", back_populates="created_cases", foreign_keys=[created_by_id])
    assigned_reviewer = relationship("User", back_populates="assigned_cases", foreign_keys=[assigned_reviewer_id])
    notes = relationship("CaseNote", back_populates="case", cascade="all, delete-orphan")
    documents = relationship("CaseDocument", back_populates="case", cascade="all, delete-orphan")
    recommendations = relationship("ReviewRecommendation", back_populates="case", cascade="all, delete-orphan")
    assignments = relationship("CaseAssignment", back_populates="case", cascade="all, delete-orphan")
    audit_logs = relationship("AuditLog", back_populates="case")
