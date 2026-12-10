from fastapi import APIRouter, Depends
from app.api.deps import get_current_user
from app.schemas.auth import UserResponse
from app.schemas.profile import (
    ProfileResponse,
    ProfileUpdateRequest,
    SkillAddRequest,
    SkillUpdateRequest,
)
from app.services.profile_service import profile_service

router = APIRouter()


@router.get("/me", response_model=ProfileResponse)
async def get_my_profile(current_user: UserResponse = Depends(get_current_user)):
    return await profile_service.get_or_create_profile(current_user)


@router.put("/me", response_model=ProfileResponse)
async def update_my_profile(
    payload: ProfileUpdateRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    return await profile_service.update_profile(current_user, payload)


@router.post("/skills", response_model=ProfileResponse)
async def add_skill(
    payload: SkillAddRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    return await profile_service.add_skill(current_user, payload)


@router.delete("/skills/{skill_name}", response_model=ProfileResponse)
async def remove_skill(
    skill_name: str,
    current_user: UserResponse = Depends(get_current_user),
):
    return await profile_service.remove_skill(current_user, skill_name)


@router.put("/skills/{skill_name}", response_model=ProfileResponse)
async def update_skill_proficiency(
    skill_name: str,
    payload: SkillUpdateRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    return await profile_service.update_skill_proficiency(current_user, skill_name, payload)


@router.get("/meta")
async def get_profile_metadata():
    return profile_service.get_metadata()
