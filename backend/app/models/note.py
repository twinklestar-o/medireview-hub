import enum
from datetime import datetime
import uuid
from sqlalchemy import Column, String, Enum, Text, ForeignKey, DateTime, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.db.session import Base

class NoteType(str, enum.Enum):
    GENERAL = "GENERAL"
    CLINICAL_REVIEW = "CLINICAL_REVIEW"
    MISSING_INFORMATION = "MISSING_INFORMATION"
    SUPERVISOR_FEEDBACK = "SUPERVISOR_FEEDBACK"
    FINAL_RECOMMENDATION = "FINAL_RECOMMENDATION"
    AI_ASSISTED = "AI_ASSISTED"

class CaseNote(Base):
    __tablename__ = "case_notes"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    case_id = Column(UUID(as_uuid=True), ForeignKey("cases.id"), nullable=False)
    author_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    note_type = Column(Enum(NoteType), nullable=False)
    content = Column(Text, nullable=False)
    is_ai_assisted = Column(Boolean, default=False)
    is_final = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    case = relationship("Case", back_populates="notes")
    author = relationship("User", back_populates="notes")

