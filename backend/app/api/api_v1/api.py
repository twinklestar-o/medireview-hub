from fastapi import APIRouter
from app.api.api_v1.endpoints import auth, users, cases, notifications, notes, recommendations, dashboard

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(cases.router, prefix="/cases", tags=["cases"])
api_router.include_router(notifications.router, prefix="/notifications", tags=["notifications"])
api_router.include_router(notes.router, prefix="/notes", tags=["notes"])
api_router.include_router(recommendations.router, prefix="/recommendations", tags=["recommendations"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
