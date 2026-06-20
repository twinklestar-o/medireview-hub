import enum
from datetime import datetime
import uuid
from sqlalchemy import Column, String, Boolean, DateTime, Enum, Text, ForeignKey, Integer, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.db.session import Base

class UserRole(str, enum.Enum):
    ADMIN = "ADMIN"
    SUPERVISOR = "SUPERVISOR"
    REVIEWER = "REVIEWER"
    AUDITOR = "AUDITOR"

class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    full_name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(Enum(UserRole), nullable=False)
    department = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    last_login_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    created_cases = relationship("Case", back_populates="creator", foreign_keys="Case.created_by_id")
    assigned_cases = relationship("Case", back_populates="assigned_reviewer", foreign_keys="Case.assigned_reviewer_id")
    notes = relationship("CaseNote", back_populates="author")
    recommendations = relationship("ReviewRecommendation", back_populates="reviewer")
    audit_logs = relationship("AuditLog", back_populates="actor")
    notifications = relationship("Notification", back_populates="user")
