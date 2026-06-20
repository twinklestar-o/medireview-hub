import enum
from datetime import datetime
import uuid
from sqlalchemy import Column, String, Enum, Text, ForeignKey, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.db.session import Base

class RecommendationType(str, enum.Enum):
    APPROVE = "APPROVE"
    DENY = "DENY"
    NEED_MORE_INFORMATION = "NEED_MORE_INFORMATION"
    ESCALATE = "ESCALATE"

class SupervisorDecision(str, enum.Enum):
    APPROVED = "APPROVED"
    RETURNED = "RETURNED"
    ESCALATED = "ESCALATED"

class ReviewRecommendation(Base):
    __tablename__ = "review_recommendations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    case_id = Column(UUID(as_uuid=True), ForeignKey("cases.id"), nullable=False)
    reviewer_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    recommendation = Column(Enum(RecommendationType), nullable=False)
    rationale = Column(Text, nullable=False)
    supervisor_decision = Column(Enum(SupervisorDecision), nullable=True)
    supervisor_feedback = Column(Text, nullable=True)
    submitted_at = Column(DateTime, default=datetime.utcnow)
    decided_at = Column(DateTime, nullable=True)

    case = relationship("Case", back_populates="recommendations")
    reviewer = relationship("User", back_populates="recommendations")
