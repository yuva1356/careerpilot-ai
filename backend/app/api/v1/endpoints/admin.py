import re
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel

from app.api.deps import get_current_admin_user
from app.db.mongodb import get_database
from app.schemas.auth import UserResponse
from app.services.company_service import company_service

router = APIRouter()


class AdminSkillReq(BaseModel):
    name: str
    proficiency: str = "intermediate"
    category: str = "Core CS"


class AdminCompanyCreate(BaseModel):
    name: str
    tier: str = "Tier 1 Product"
    industry: str = "Technology"
    description: str = ""
    location: str = "Bangalore"
    ctc_range: str = "20 - 40 LPA"
    required_skills: List[AdminSkillReq] = []


@router.get("/stats")
async def get_admin_stats(current_admin: UserResponse = Depends(get_current_admin_user)):
    db = get_database()
    if db is None:
        return {
            "total_students": 0,
            "verified_students": 0,
            "total_companies": 6,
            "total_assessments": 0,
            "total_attempts": 0,
            "avg_readiness_score": 0,
            "total_verified_skills": 0,
            "active_streaks_count": 0,
        }

    total_students = await db.users.count_documents({"role": "student"})
    verified_students = await db.users.count_documents({"role": "student", "is_verified": True})
    total_companies = await db.companies.count_documents({})
    total_attempts = await db.assessment_attempts.count_documents({})
    active_streaks_count = await db.users.count_documents({"role": "student", "streak_count": {"$gte": 2}})

    total_verified_skills = 0
    readiness_sum = 0
    student_docs = await db.users.find({"role": "student"}).to_list(500)
    for u in student_docs:
        uid = str(u["_id"])
        prof = await db.profiles.find_one({"user_id": uid}) or {}
        skills = prof.get("skills", [])
        v_count = sum(1 for s in skills if s.get("is_verified"))
        total_verified_skills += v_count
        readiness_sum += min(98, 45 + v_count * 10 + (15 if prof.get("academic", {}).get("college_name") else 0))

    avg_readiness_score = int(readiness_sum / len(student_docs)) if student_docs else 0

    return {
        "total_students": total_students,
        "verified_students": verified_students,
        "total_companies": total_companies,
        "total_assessments": total_attempts,
        "total_attempts": total_attempts,
        "avg_readiness_score": avg_readiness_score,
        "total_verified_skills": total_verified_skills,
        "active_streaks_count": active_streaks_count,
    }


@router.get("/students")
async def list_students(
    search: Optional[str] = Query(None),
    current_admin: UserResponse = Depends(get_current_admin_user),
):
    db = get_database()
    if db is None:
        return []

    query: Dict[str, Any] = {"role": "student"}
    if search:
        safe_search = re.escape(search.strip())
        query["$or"] = [
            {"full_name": {"$regex": safe_search, "$options": "i"}},
            {"email": {"$regex": safe_search, "$options": "i"}},
        ]

    students = []
    async for u in db.users.find(query).limit(100):
        uid = str(u["_id"])
        prof = await db.profiles.find_one({"user_id": uid}) or {}
        skills = prof.get("skills", [])
        verified_count = sum(1 for s in skills if s.get("is_verified"))
        acad = prof.get("academic", {})
        goals = prof.get("career_goals", {})
        readiness_score = min(98, 45 + verified_count * 10 + (15 if acad.get("college_name") else 0))
        readiness_tier = (
            "Offer Ready" if readiness_score >= 85
            else "Strong Contender" if readiness_score >= 70
            else "Emerging Contender"
        )
        students.append({
            "id": uid,
            "full_name": u.get("full_name", "Student"),
            "email": u.get("email", ""),
            "is_verified": u.get("is_verified", False),
            "streak_count": u.get("streak_count", 1),
            "target_companies": prof.get("target_companies", []),
            "target_roles": goals.get("target_roles", ["Software Development Engineer"]),
            "skills_count": len(skills),
            "verified_skills_count": verified_count,
            "college_name": acad.get("college_name", "Not specified"),
            "degree": acad.get("degree", "B.Tech"),
            "cgpa": acad.get("cgpa"),
            "readiness_score": readiness_score,
            "readiness_tier": readiness_tier,
        })
    return students


@router.post("/companies")
async def create_company(
    payload: AdminCompanyCreate,
    current_admin: UserResponse = Depends(get_current_admin_user),
):
    db = get_database()
    if db is None:
        raise HTTPException(status_code=503, detail="Database unavailable")

    await company_service._ensure_seed()
    slug = re.sub(r"[^a-z0-9]+", "-", payload.name.lower()).strip("-")
    existing = await db.companies.find_one({"slug": slug})
    if existing:
        raise HTTPException(status_code=400, detail="Company with this name already exists.")

    doc = {
        "slug": slug,
        "name": payload.name.strip(),
        "tier": payload.tier,
        "industry": payload.industry,
        "location": payload.location,
        "ctc_range": payload.ctc_range,
        "description": payload.description,
        "required_skills": [s.model_dump() for s in payload.required_skills],
        "hiring_rounds": ["Online Assessment", "Technical Round 1", "Technical Round 2", "HR Round"],
    }
    await db.companies.insert_one(doc)
    doc.pop("_id", None)
    return doc


@router.delete("/companies/{slug}")
async def delete_company(
    slug: str,
    current_admin: UserResponse = Depends(get_current_admin_user),
):
    db = get_database()
    if db is None:
        raise HTTPException(status_code=503, detail="Database unavailable")

    res = await db.companies.delete_one({"slug": slug})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Company not found.")
    return {"status": "deleted", "slug": slug}
