from datetime import datetime
import random
from sqlalchemy.orm import Session
from app.models.case import Case, CaseStatus

STATUS_TRANSITION_MATRIX = {
    CaseStatus.DRAFT: [CaseStatus.PENDING_ASSIGNMENT, CaseStatus.CANCELLED],
    CaseStatus.PENDING_ASSIGNMENT: [CaseStatus.ASSIGNED, CaseStatus.CANCELLED],
    CaseStatus.ASSIGNED: [CaseStatus.IN_REVIEW, CaseStatus.RETURNED, CaseStatus.CANCELLED],
    CaseStatus.IN_REVIEW: [CaseStatus.NEED_MORE_INFORMATION, CaseStatus.REVIEW_SUBMITTED, CaseStatus.ESCALATED],
    CaseStatus.NEED_MORE_INFORMATION: [CaseStatus.IN_REVIEW, CaseStatus.CANCELLED],
    CaseStatus.REVIEW_SUBMITTED: [CaseStatus.COMPLETED, CaseStatus.RETURNED, CaseStatus.ESCALATED],
    CaseStatus.RETURNED: [CaseStatus.IN_REVIEW, CaseStatus.CANCELLED],
    CaseStatus.ESCALATED: [CaseStatus.IN_REVIEW, CaseStatus.COMPLETED, CaseStatus.CANCELLED],
    CaseStatus.COMPLETED: [],
    CaseStatus.CANCELLED: [],
}

def validate_status_transition(current_status: CaseStatus, next_status: CaseStatus) -> bool:
    if current_status == next_status:
        return True
    return next_status in STATUS_TRANSITION_MATRIX.get(current_status, [])

def generate_case_number(db: Session) -> str:

    """
    Generates a unique case number in format: CASE-YYYYMMDD-XXXX
    """
    today_str = datetime.utcnow().strftime("%Y%m%d")
    while True:
        random_suffix = "".join([str(random.randint(0, 9)) for _ in range(4)])
        case_number = f"CASE-{today_str}-{random_suffix}"
        exists = db.query(Case).filter(Case.case_number == case_number).first()
        if not exists:
            return case_number
