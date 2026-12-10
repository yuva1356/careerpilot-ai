from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class ChatMessageSchema(BaseModel):
    id: str
    sender: str  # user | coach
    content: str
    timestamp: datetime
    response_source: Optional[str] = None  # "gemini" | "fallback"


class CandidateContextSnapshot(BaseModel):
    full_name: str
    target_roles: List[str] = Field(default_factory=list)
    target_companies: List[str] = Field(default_factory=list)
    readiness_score: int = 0
    readiness_tier: str = "Not Evaluated"
    verified_skills: List[str] = Field(default_factory=list)
    missing_critical_skills: List[str] = Field(default_factory=list)
    streak_count: int = 0

    # Rich context fields (Phase 2)
    self_reported_skills: List[Dict[str, Any]] = Field(default_factory=list)
    academic_info: Optional[Dict[str, Any]] = None
    assessment_summary: List[Dict[str, Any]] = Field(default_factory=list)
    roadmap_progress: Optional[Dict[str, Any]] = None
    latest_resume: Optional[Dict[str, Any]] = None
    company_benchmarks: List[Dict[str, Any]] = Field(default_factory=list)


class CoachConversationResponse(BaseModel):
    conversation_id: str
    user_id: str
    messages: List[ChatMessageSchema]
    candidate_context: CandidateContextSnapshot


class SendMessageRequest(BaseModel):
    message: str
    context_mode: Optional[str] = "general"
