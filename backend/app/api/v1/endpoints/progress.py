from fastapi import APIRouter, Depends
from app.api.deps import get_current_user
from app.schemas.auth import UserResponse
from app.services.progress_service import progress_service, GoalUpdateRequest

router = APIRouter()


@router.get("/summary")
async def get_progress_summary(current_user: UserResponse = Depends(get_current_user)):
    return await progress_service.get_summary(current_user)


@router.put("/goal")
async def update_progress_goal(
    payload: GoalUpdateRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    return await progress_service.update_goal(current_user, payload)
