import uuid
from datetime import datetime
from pydantic import BaseModel
from typing import Optional

class NotificationBase(BaseModel):
    title: str
    message: str
    type: str
    related_case_id: Optional[uuid.UUID] = None

class NotificationCreate(NotificationBase):
    user_id: uuid.UUID

class Notification(NotificationBase):
    id: uuid.UUID
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True
