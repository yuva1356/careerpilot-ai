from typing import List
from pydantic import BaseModel


class ReadinessPillar(BaseModel):
    name: str
    score: int
    weight_percentage: int
    description: str
    status: str = "moderate"  # strong | moderate | weak


class CompanyReadinessItem(BaseModel):
    company_name: str
    tier: str
    match_score: int
    verdict: str
    missing_skills: List[str] = []


class PlacementReadinessResponse(BaseModel):
    overall_score: int
    readiness_tier: str
    percentile_rank: int
    summary: str
    pillars: List[ReadinessPillar]
    company_readiness: List[CompanyReadinessItem]
    strengths: List[str]
    critical_improvements: List[str]
