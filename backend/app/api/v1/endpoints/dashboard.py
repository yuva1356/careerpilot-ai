from fastapi import APIRouter, Depends
from app.api.deps import get_current_user
from app.schemas.auth import UserResponse
from app.services.dashboard_service import dashboard_service

router = APIRouter()


@router.get("/overview")
async def get_dashboard_overview(current_user: UserResponse = Depends(get_current_user)):
    return await dashboard_service.get_overview(current_user)
