from typing import Optional
from fastapi import APIRouter, Depends, Query
from app.api.deps import get_current_user, get_optional_current_user
from app.schemas.auth import UserResponse
from app.services.company_service import company_service

router = APIRouter()


@router.get("")
async def list_companies(
    search: Optional[str] = Query(None),
    industry: Optional[str] = Query(None),
    tier: Optional[str] = Query(None),
    current_user: Optional[UserResponse] = Depends(get_optional_current_user),
):
    return await company_service.list_companies(
        user=current_user,
        search=search,
        industry=industry,
        tier=tier,
    )


@router.get("/filters")
async def get_company_filters():
    return await company_service.get_filters()


@router.get("/{slug_or_id}")
async def get_company_detail(
    slug_or_id: str,
    current_user: Optional[UserResponse] = Depends(get_optional_current_user),
):
    return await company_service.get_company_detail(slug_or_id, user=current_user)


@router.post("/{company_name}/target")
async def toggle_target_company(
    company_name: str,
    current_user: UserResponse = Depends(get_current_user),
):
    return await company_service.toggle_target_company(current_user, company_name)
