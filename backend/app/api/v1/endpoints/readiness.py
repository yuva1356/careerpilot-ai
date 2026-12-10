from fastapi import APIRouter, Depends
from app.api.deps import get_current_user
from app.schemas.auth import UserResponse
from app.schemas.readiness import PlacementReadinessResponse
from app.services.readiness_service import readiness_service

router = APIRouter()


@router.get("/me", response_model=PlacementReadinessResponse)
async def get_my_readiness(current_user: UserResponse = Depends(get_current_user)):
    return await readiness_service.get_placement_readiness(current_user)
