from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app import models, schemas
from app.api import deps
from app.db.session import get_db

router = APIRouter()

@router.get("/", response_model=list[schemas.Notification])
def get_notifications(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user),
):
    return db.query(models.Notification).filter(models.Notification.user_id == current_user.id).all()

@router.patch("/{id}/read")
def read_notification(
    id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user),
):
    notif = db.query(models.Notification).filter(models.Notification.id == id, models.Notification.user_id == current_user.id).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    notif.is_read = True
    db.commit()
    return {"message": "Notification marked as read"}
