from fastapi import APIRouter
from app.api.v1.endpoints import (
    health,
    auth,
    profile,
    dashboard,
    companies,
    skill_gap,
    roadmaps,
    progress,
    assessments,
    readiness,
    resumes,
    coach,
    notifications,
    admin,
)

api_router = APIRouter()

api_router.include_router(health.router, prefix="/health", tags=["Health"])
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(profile.router, prefix="/profile", tags=["Profile"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])
api_router.include_router(companies.router, prefix="/companies", tags=["Companies"])
api_router.include_router(skill_gap.router, prefix="/skill-gap", tags=["Skill Gap"])
api_router.include_router(roadmaps.router, prefix="/roadmaps", tags=["Roadmaps"])
api_router.include_router(progress.router, prefix="/progress", tags=["Progress"])
api_router.include_router(assessments.router, prefix="/assessments", tags=["Assessments"])
api_router.include_router(readiness.router, prefix="/readiness", tags=["Readiness"])
api_router.include_router(resumes.router, prefix="/resumes", tags=["Resumes"])
api_router.include_router(coach.router, prefix="/coach", tags=["AI Coach"])
api_router.include_router(notifications.router, prefix="/notifications", tags=["Notifications"])
api_router.include_router(admin.router, prefix="/admin", tags=["Admin"])
