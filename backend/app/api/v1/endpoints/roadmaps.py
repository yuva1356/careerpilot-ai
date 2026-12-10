from fastapi import APIRouter, Depends
from app.api.deps import get_current_user
from app.schemas.auth import UserResponse
from app.services.roadmap_service import roadmap_service, RoadmapStatusUpdate

router = APIRouter()


@router.get("/me")
async def get_my_roadmap(current_user: UserResponse = Depends(get_current_user)):
    return await roadmap_service.get_or_create_roadmap(current_user)


@router.patch("/items/{item_id}/status")
async def update_roadmap_item_status(
    item_id: str,
    payload: RoadmapStatusUpdate,
    current_user: UserResponse = Depends(get_current_user),
):
    return await roadmap_service.update_item_status(current_user, item_id, payload.status)
