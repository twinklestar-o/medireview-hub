from typing import List, Dict
from fastapi import APIRouter, Depends

from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from app import models, schemas
from app.api import deps
from app.db.session import get_db

router = APIRouter()

@router.get("/summary", response_model=schemas.DashboardSummary)
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user),
):
    # Total Active
    total_active = db.query(models.Case).filter(models.Case.status != models.CaseStatus.COMPLETED, models.Case.status != models.CaseStatus.CANCELLED).count()
    
    # Overdue
    overdue = db.query(models.Case).filter(
        models.Case.status != models.CaseStatus.COMPLETED,
        models.Case.status != models.CaseStatus.CANCELLED,
        models.Case.due_date < datetime.utcnow()
    ).count()
    
    # Due Soon (24h)
    due_soon = db.query(models.Case).filter(
        models.Case.status != models.CaseStatus.COMPLETED,
        models.Case.status != models.CaseStatus.CANCELLED,
        models.Case.due_date >= datetime.utcnow(),
        models.Case.due_date <= datetime.utcnow() + timedelta(hours=24)
    ).count()
    
    # Completed this month
    first_day = datetime.utcnow().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    completed = db.query(models.Case).filter(
        models.Case.status == models.CaseStatus.COMPLETED,
        models.Case.completed_at >= first_day
    ).count()
    
    return {
        "totalActiveCases": total_active,
        "overdueCases": overdue,
        "dueSoonCases": due_soon,
        "completedThisMonth": completed,
        "averageCompletionHours": 0.0 # Placeholder for now
    }

@router.get("/cases-by-status", response_model=List[schemas.StatusStats])
def get_cases_by_status(db: Session = Depends(get_db)):
    results = db.query(models.Case.status, func.count(models.Case.id)).group_by(models.Case.status).all()
    return [{"status": r[0], "count": r[1]} for r in results]
