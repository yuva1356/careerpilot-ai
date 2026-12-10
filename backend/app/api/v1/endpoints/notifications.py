from fastapi import APIRouter, Depends
from app.api.deps import get_current_user
from app.schemas.auth import UserResponse
from app.services.notification_service import notification_service

router = APIRouter()


@router.get("")
async def list_notifications(current_user: UserResponse = Depends(get_current_user)):
    return await notification_service.list_notifications(current_user)


@router.patch("/{notification_id}/read")
async def mark_as_read(
    notification_id: str,
    current_user: UserResponse = Depends(get_current_user),
):
    return await notification_service.mark_as_read(current_user, notification_id)


@router.post("/mark-all-read")
async def mark_all_as_read(current_user: UserResponse = Depends(get_current_user)):
    return await notification_service.mark_all_as_read(current_user)


@router.get("/achievements")
async def get_achievements(current_user: UserResponse = Depends(get_current_user)):
    return await notification_service.get_achievements(current_user)
