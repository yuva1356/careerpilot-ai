from typing import List, Optional
from pydantic import BaseModel, Field


class AcademicInfo(BaseModel):
    college_name: str = ""
    degree: str = ""
    branch: str = ""
    graduation_year: Optional[int] = None
    cgpa: Optional[float] = None


class PersonalInfo(BaseModel):
    phone: str = ""
    city: str = ""
    state: str = ""
    linkedin_url: str = ""
    github_url: str = ""
    portfolio_url: str = ""


class CareerGoals(BaseModel):
    primary_goal: str = ""
    target_roles: List[str] = Field(default_factory=lambda: ["Software Development Engineer"])
    expected_ctc_min: Optional[float] = None


class SkillItem(BaseModel):
    name: str
    category: str = "Programming"
    proficiency: str = "intermediate"  # beginner | intermediate | advanced
    is_verified: bool = False


class SkillAddRequest(BaseModel):
    name: str
    category: str = "Programming"
    proficiency: str = "intermediate"


class SkillUpdateRequest(BaseModel):
    proficiency: str


class ProfileUpdateRequest(BaseModel):
    academic: Optional[AcademicInfo] = None
    personal: Optional[PersonalInfo] = None
    career_goals: Optional[CareerGoals] = None
    target_companies: Optional[List[str]] = None


class ProfileResponse(BaseModel):
    user_id: str
    full_name: str
    email: str
    academic: AcademicInfo = Field(default_factory=AcademicInfo)
    personal: PersonalInfo = Field(default_factory=PersonalInfo)
    career_goals: CareerGoals = Field(default_factory=CareerGoals)
    target_companies: List[str] = Field(default_factory=lambda: ["Google", "Amazon"])
    skills: List[SkillItem] = Field(default_factory=list)
    completeness_percentage: int = 20
