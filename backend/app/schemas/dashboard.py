from typing import List, Dict
from pydantic import BaseModel

class DashboardSummary(BaseModel):
    totalActiveCases: int
    overdueCases: int
    dueSoonCases: int
    completedThisMonth: int
    averageCompletionHours: float

class StatusStats(BaseModel):
    status: str
    count: int

class PriorityStats(BaseModel):
    priority: str
    count: int
