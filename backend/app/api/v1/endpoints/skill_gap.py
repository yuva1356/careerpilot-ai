from fastapi import APIRouter, Depends
from app.api.deps import get_current_user
from app.schemas.auth import UserResponse
from app.services.skill_gap_service import skill_gap_service

router = APIRouter()


@router.get("/analysis")
async def get_skill_gap_analysis(current_user: UserResponse = Depends(get_current_user)):
    return await skill_gap_service.analyze_gaps(current_user)
