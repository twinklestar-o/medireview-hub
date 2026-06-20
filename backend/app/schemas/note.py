import uuid
from datetime import datetime
from pydantic import BaseModel
from typing import Optional
from app.models.note import NoteType

class CaseNoteBase(BaseModel):
    note_type: NoteType
    content: str
    is_final: Optional[bool] = False
    is_ai_assisted: Optional[bool] = False

class CaseNoteCreate(CaseNoteBase):
    pass

class CaseNote(CaseNoteBase):
    id: uuid.UUID
    case_id: uuid.UUID
    author_id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
