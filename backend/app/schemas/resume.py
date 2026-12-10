from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class ATSMetric(BaseModel):
    name: str
    score: int
    status: str  # pass | warning | fail
    feedback: str


class BulletImprovement(BaseModel):
    original_text: str
    improved_text: str
    rationale: str


class AnalyzeTextRequest(BaseModel):
    raw_text: str = Field(..., min_length=20)
    target_role: Optional[str] = "Software Development Engineer"
    target_company: Optional[str] = "Google"


class ResumeAnalysisResponse(BaseModel):
    id: str
    user_id: str
    file_name: str
    target_role: str
    target_company: str
    overall_score: int
    tier: str
    word_count: int
    metrics: List[ATSMetric]
    extracted_skills: List[str]
    missing_critical_keywords: List[str]
    bullet_improvements: List[BulletImprovement]
    key_recommendations: List[str]
    created_at: datetime
