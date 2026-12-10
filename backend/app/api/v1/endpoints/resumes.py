from typing import List, Optional
from fastapi import APIRouter, Depends, UploadFile, File, Form
from app.schemas.auth import UserResponse
from app.api.deps import get_current_user
from app.schemas.resume import (
    ResumeAnalysisResponse,
    AnalyzeTextRequest,
)
from app.services.resume_service import resume_service

router = APIRouter()


@router.post("/upload", response_model=ResumeAnalysisResponse, summary="Upload PDF or text resume file for ATS analysis")
async def upload_resume_file(
    file: UploadFile = File(...),
    target_role: Optional[str] = Form(None),
    target_company: Optional[str] = Form(None),
    current_user: UserResponse = Depends(get_current_user),
):
    text = await resume_service.extract_text_from_file(file)
    return await resume_service.analyze_resume_text(
        user=current_user,
        text=text,
        file_name=file.filename or "Uploaded Resume",
        target_role=target_role,
        target_company=target_company,
    )


@router.post("/analyze-text", response_model=ResumeAnalysisResponse, summary="Analyze raw pasted resume text")
async def analyze_resume_text(
    payload: AnalyzeTextRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    return await resume_service.analyze_resume_text(
        user=current_user,
        text=payload.raw_text,
        file_name="Pasted Resume Text",
        target_role=payload.target_role,
        target_company=payload.target_company,
    )


@router.get("/latest", response_model=Optional[ResumeAnalysisResponse], summary="Get candidate's most recent resume analysis")
async def get_latest_analysis(current_user: UserResponse = Depends(get_current_user)):
    return await resume_service.get_latest_analysis(current_user.id)


@router.get("/history", response_model=List[ResumeAnalysisResponse], summary="List past resume analyses history")
async def list_analysis_history(current_user: UserResponse = Depends(get_current_user)):
    return await resume_service.list_analysis_history(current_user.id)
