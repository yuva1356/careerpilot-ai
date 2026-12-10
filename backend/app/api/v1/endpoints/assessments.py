from fastapi import APIRouter, Depends
from app.api.deps import get_current_user
from app.schemas.auth import UserResponse
from app.services.assessment_service import assessment_service, SubmitAssessmentRequest

router = APIRouter()


@router.get("")
async def list_assessments(current_user: UserResponse = Depends(get_current_user)):
    return await assessment_service.list_assessments(current_user)


@router.get("/{slug}/test")
async def get_assessment_test(
    slug: str,
    current_user: UserResponse = Depends(get_current_user),
):
    return await assessment_service.get_assessment_test(slug)


@router.post("/{slug}/submit")
async def submit_assessment(
    slug: str,
    payload: SubmitAssessmentRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    return await assessment_service.submit_assessment(current_user, slug, payload)


@router.get("/attempts/{attempt_id}")
async def get_attempt_result(
    attempt_id: str,
    current_user: UserResponse = Depends(get_current_user),
):
    return await assessment_service.get_attempt_result(current_user, attempt_id)
