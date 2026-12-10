from datetime import datetime, timezone
from typing import Dict, Any, List
from fastapi import HTTPException
from app.db.mongodb import get_database
from app.schemas.auth import UserResponse
from app.schemas.profile import (
    ProfileResponse,
    ProfileUpdateRequest,
    SkillAddRequest,
    SkillUpdateRequest,
    AcademicInfo,
    PersonalInfo,
    CareerGoals,
    SkillItem,
)

SKILL_CATALOG = [
    "Data Structures & Algorithms", "Python", "Java", "C++", "JavaScript", "TypeScript",
    "React", "Node.js", "FastAPI", "Django", "SQL", "PostgreSQL", "MongoDB", "Redis",
    "Docker", "Kubernetes", "AWS", "System Design", "Operating Systems", "DBMS",
    "Computer Networks", "OOP", "Git", "REST API", "Microservices", "Machine Learning"
]

TARGET_ROLES_CATALOG = [
    "Software Development Engineer",
    "Full Stack Developer",
    "Backend Engineer",
    "Frontend Developer",
    "Data Scientist",
    "Machine Learning Engineer",
    "DevOps / Cloud Engineer",
]


class ProfileService:
    def _compute_completeness(self, doc: Dict[str, Any]) -> int:
        score = 20  # Base for verified account
        acad = doc.get("academic", {})
        if acad.get("college_name") and acad.get("degree"):
            score += 20
        if acad.get("cgpa") is not None:
            score += 10
        pers = doc.get("personal", {})
        if pers.get("github_url") or pers.get("linkedin_url"):
            score += 15
        goals = doc.get("career_goals", {})
        if goals.get("target_roles"):
            score += 10
        if doc.get("target_companies"):
            score += 10
        if len(doc.get("skills", [])) >= 3:
            score += 15
        return min(score, 100)

    def _doc_to_response(self, doc: Dict[str, Any], user: UserResponse) -> ProfileResponse:
        return ProfileResponse(
            user_id=user.id,
            full_name=user.full_name,
            email=user.email,
            academic=AcademicInfo(**(doc.get("academic") or {})),
            personal=PersonalInfo(**(doc.get("personal") or {})),
            career_goals=CareerGoals(**(doc.get("career_goals") or {})),
            target_companies=doc.get("target_companies") or ["Google", "Amazon"],
            skills=[SkillItem(**s) for s in (doc.get("skills") or [])],
            completeness_percentage=self._compute_completeness(doc),
        )

    async def get_or_create_profile(self, user: UserResponse) -> ProfileResponse:
        db = get_database()
        if db is None:
            return ProfileResponse(
                user_id=user.id,
                full_name=user.full_name,
                email=user.email,
            )

        doc = await db.profiles.find_one({"user_id": user.id})
        if not doc:
            now = datetime.now(timezone.utc)
            doc = {
                "user_id": user.id,
                "academic": AcademicInfo().model_dump(),
                "personal": PersonalInfo().model_dump(),
                "career_goals": CareerGoals().model_dump(),
                "target_companies": ["Google", "Amazon"],
                "skills": [
                    {"name": "Data Structures & Algorithms", "category": "Core CS", "proficiency": "intermediate", "is_verified": False},
                    {"name": "Python", "category": "Programming", "proficiency": "intermediate", "is_verified": False},
                    {"name": "SQL", "category": "Database", "proficiency": "beginner", "is_verified": False},
                ],
                "created_at": now,
                "updated_at": now,
            }
            await db.profiles.insert_one(doc)
        return self._doc_to_response(doc, user)

    async def update_profile(self, user: UserResponse, payload: ProfileUpdateRequest) -> ProfileResponse:
        db = get_database()
        await self.get_or_create_profile(user)
        if db is None:
            raise HTTPException(status_code=503, detail="Database unavailable")

        update_fields: Dict[str, Any] = {"updated_at": datetime.now(timezone.utc)}
        if payload.academic is not None:
            update_fields["academic"] = payload.academic.model_dump()
        if payload.personal is not None:
            update_fields["personal"] = payload.personal.model_dump()
        if payload.career_goals is not None:
            update_fields["career_goals"] = payload.career_goals.model_dump()
        if payload.target_companies is not None:
            update_fields["target_companies"] = payload.target_companies

        await db.profiles.update_one({"user_id": user.id}, {"$set": update_fields})
        doc = await db.profiles.find_one({"user_id": user.id})
        return self._doc_to_response(doc, user)

    async def add_skill(self, user: UserResponse, payload: SkillAddRequest) -> ProfileResponse:
        db = get_database()
        await self.get_or_create_profile(user)
        if db is None:
            raise HTTPException(status_code=503, detail="Database unavailable")

        doc = await db.profiles.find_one({"user_id": user.id})
        skills = doc.get("skills", [])
        if any(s["name"].lower() == payload.name.strip().lower() for s in skills):
            raise HTTPException(status_code=400, detail="Skill already exists in profile.")

        skills.append({
            "name": payload.name.strip(),
            "category": payload.category,
            "proficiency": payload.proficiency,
            "is_verified": False,
        })
        await db.profiles.update_one(
            {"user_id": user.id},
            {"$set": {"skills": skills, "updated_at": datetime.now(timezone.utc)}}
        )
        doc = await db.profiles.find_one({"user_id": user.id})
        return self._doc_to_response(doc, user)

    async def remove_skill(self, user: UserResponse, skill_name: str) -> ProfileResponse:
        db = get_database()
        if db is None:
            raise HTTPException(status_code=503, detail="Database unavailable")

        doc = await db.profiles.find_one({"user_id": user.id})
        if not doc:
            raise HTTPException(status_code=404, detail="Profile not found.")

        skills = [s for s in doc.get("skills", []) if s["name"].lower() != skill_name.lower()]
        await db.profiles.update_one(
            {"user_id": user.id},
            {"$set": {"skills": skills, "updated_at": datetime.now(timezone.utc)}}
        )
        doc = await db.profiles.find_one({"user_id": user.id})
        return self._doc_to_response(doc, user)

    async def update_skill_proficiency(self, user: UserResponse, skill_name: str, payload: SkillUpdateRequest) -> ProfileResponse:
        db = get_database()
        if db is None:
            raise HTTPException(status_code=503, detail="Database unavailable")

        doc = await db.profiles.find_one({"user_id": user.id})
        if not doc:
            raise HTTPException(status_code=404, detail="Profile not found.")

        skills = doc.get("skills", [])
        updated = False
        for s in skills:
            if s["name"].lower() == skill_name.lower():
                s["proficiency"] = payload.proficiency
                updated = True
        if not updated:
            raise HTTPException(status_code=404, detail="Skill not found.")

        await db.profiles.update_one(
            {"user_id": user.id},
            {"$set": {"skills": skills, "updated_at": datetime.now(timezone.utc)}}
        )
        doc = await db.profiles.find_one({"user_id": user.id})
        return self._doc_to_response(doc, user)

    def get_metadata(self) -> Dict[str, Any]:
        return {
            "skills_catalog": SKILL_CATALOG,
            "target_roles": TARGET_ROLES_CATALOG,
            "proficiency_levels": ["beginner", "intermediate", "advanced"],
            "categories": ["Core CS", "Programming", "Frontend", "Backend", "Database", "Cloud & DevOps", "System Design"],
        }


profile_service = ProfileService()
