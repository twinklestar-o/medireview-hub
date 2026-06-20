from app.db.session import SessionLocal
from app.models import User, UserRole, Case, CaseStatus, CasePriority
from app.core.security import get_password_hash
from datetime import datetime, timedelta
import uuid

def seed():
    db = SessionLocal()
    
    # 1. Users
    users = [
        {"full_name": "Admin User", "email": "admin@medireview.demo", "role": UserRole.ADMIN},
        {"full_name": "Supervisor User", "email": "supervisor@medireview.demo", "role": UserRole.SUPERVISOR},
        {"full_name": "Reviewer One", "email": "reviewer1@medireview.demo", "role": UserRole.REVIEWER},
        {"full_name": "Reviewer Two", "email": "reviewer2@medireview.demo", "role": UserRole.REVIEWER},
        {"full_name": "Auditor User", "email": "auditor@medireview.demo", "role": UserRole.AUDITOR},
    ]
    
    db_users = {}
    for u in users:
        db_user = db.query(User).filter(User.email == u["email"]).first()
        if not db_user:
            db_user = User(
                full_name=u["full_name"],
                email=u["email"],
                password_hash=get_password_hash("Password123!"),
                role=u["role"],
                is_active=True
            )
            db.add(db_user)
            db.commit()
            db.refresh(db_user)
        db_users[u["role"]] = db_user
        
    # 2. Cases
    if db.query(Case).count() == 0:
        case_types = ["Prior Authorization", "Medical Necessity Review", "Claim Review"]
        for i in range(20):
            case = Case(
                case_number=f"CASE-20260620-{i:04d}",
                title=f"Sample Medical Review {i}",
                patient_code=f"PT-{i:04d}",
                case_type=case_types[i % 3],
                requested_service="MRI Review" if i % 2 == 0 else "Specialist Referral",
                priority=CasePriority.HIGH if i % 5 == 0 else CasePriority.MEDIUM,
                status=CaseStatus.PENDING_ASSIGNMENT if i < 10 else CaseStatus.ASSIGNED,
                description=f"This is a dummy medical review case for testing. Case index {i}.",
                due_date=datetime.utcnow() + timedelta(days=2),
                created_by_id=db_users[UserRole.ADMIN].id,
                assigned_reviewer_id=db_users[UserRole.REVIEWER].id if i >= 10 else None
            )
            db.add(case)
        db.commit()
    
    print("Seeding completed successfully.")
    db.close()

if __name__ == "__main__":
    seed()
