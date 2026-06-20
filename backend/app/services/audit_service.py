from sqlalchemy.orm import Session
from app.models.audit import AuditLog
from typing import Any, Optional
import uuid

def log_action(
    db: Session,
    actor_id: Optional[uuid.UUID],
    action_type: str,
    entity_type: str,
    entity_id: str,
    case_id: Optional[uuid.UUID] = None,
    previous_value: Optional[Any] = None,
    new_value: Optional[Any] = None
):
    audit_log = AuditLog(
        actor_id=actor_id,
        action_type=action_type,
        entity_type=entity_type,
        entity_id=entity_id,
        case_id=case_id,
        previous_value=previous_value if previous_value is None or isinstance(previous_value, dict) else {"val": previous_value},
        new_value=new_value if new_value is None or isinstance(new_value, dict) else {"val": new_value},
    )
    db.add(audit_log)
    db.commit()
