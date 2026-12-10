from datetime import datetime, timezone
from typing import Dict, Any, Optional, List
from app.db.mongodb import get_database
from app.schemas.auth import UserResponse
from app.services.profile_service import profile_service


class DashboardService:
    async def log_activity(
        self,
        user_id: str,
        activity_type: str,
        title: str,
        description: str = "",
        metadata: Optional[Dict[str, Any]] = None,
    ):
        db = get_database()
        if db is None:
            return
        await db.activities.insert_one({
            "user_id": user_id,
            "type": activity_type,
            "title": title,
            "description": description,
            "metadata": metadata or {},
            "created_at": datetime.now(timezone.utc),
        })

    async def get_overview(self, user: UserResponse) -> Dict[str, Any]:
        db = get_database()
        profile = await profile_service.get_or_create_profile(user)

        skills_list = profile.skills or []
        verified_count = sum(1 for s in skills_list if s.is_verified)
        by_category: Dict[str, int] = {}
        for s in skills_list:
            by_category[s.category] = by_category.get(s.category, 0) + 1

        # Compute lightweight readiness summary
        overall_score = min(98, 40 + profile.completeness_percentage // 4 + verified_count * 8)
        tier = (
            "Offer Ready" if overall_score >= 85
            else "Strong Contender" if overall_score >= 70
            else "Emerging Contender"
        )

        activities: List[Dict[str, Any]] = []
        if db is not None:
            cursor = db.activities.find({"user_id": user.id}).sort("created_at", -1).limit(8)
            async for act in cursor:
                activities.append({
                    "id": str(act["_id"]),
                    "type": act.get("type", "activity"),
                    "title": act.get("title", "Activity"),
                    "description": act.get("description", ""),
                    "timestamp": act.get("created_at", datetime.now(timezone.utc)).isoformat(),
                })

        if not activities:
            activities = [
                {
                    "id": "welcome-1",
                    "type": "profile_setup",
                    "title": "Joined CareerPilot AI",
                    "description": "Account initialized and placement profile created.",
                    "timestamp": datetime.now(timezone.utc).isoformat(),
                }
            ]

        return {
            "user": {
                "id": user.id,
                "full_name": user.full_name,
                "email": user.email,
                "role": user.role,
                "college_name": profile.academic.college_name or "Your University",
                "degree": profile.academic.degree,
                "branch": profile.academic.branch,
                "graduation_year": profile.academic.graduation_year,
            },
            "profile_completeness": profile.completeness_percentage,
            "target_companies": profile.target_companies,
            "skills": {
                "total": len(skills_list),
                "verified": verified_count,
                "by_category": by_category,
                "items": [s.model_dump() for s in skills_list],
            },
            "readiness": {
                "overall_score": overall_score,
                "tier": tier,
                "target_role": profile.career_goals.target_roles[0] if profile.career_goals.target_roles else "Software Development Engineer",
            },
            "streak": {
                "current_streak": user.streak_count,
                "best_streak": max(user.streak_count, 5),
                "weekly_active_days": min(7, user.streak_count),
            },
            "recent_activities": activities,
        }


dashboard_service = DashboardService()
