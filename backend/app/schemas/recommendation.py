import uuid
from datetime import datetime
from pydantic import BaseModel
from typing import Optional
from app.models.recommendation import RecommendationType, SupervisorDecision

class RecommendationBase(BaseModel):
    recommendation: RecommendationType
    rationale: str

class RecommendationCreate(RecommendationBase):
    pass

class Recommendation(RecommendationBase):
    id: uuid.UUID
    case_id: uuid.UUID
    reviewer_id: uuid.UUID
    supervisor_decision: Optional[SupervisorDecision] = None
    supervisor_feedback: Optional[str] = None
    submitted_at: datetime
    decided_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class SupervisorDecisionUpdate(BaseModel):
    decision: SupervisorDecision
    feedback: Optional[str] = None
