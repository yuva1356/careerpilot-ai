from datetime import datetime, timezone
from typing import Dict, Any, List
from bson import ObjectId
from app.db.mongodb import get_database
from app.schemas.auth import UserResponse
from app.services.profile_service import profile_service


class NotificationService:
    async def list_notifications(self, user: UserResponse) -> List[Dict[str, Any]]:
        db = get_database()
        now = datetime.now(timezone.utc)
        if db is None:
            return []

        docs = await db.notifications.find({"user_id": user.id}).sort("created_at", -1).limit(20).to_list(20)
        if not docs:
            seed = [
                {
                    "user_id": user.id,
                    "title": "Welcome to CareerPilot AI!",
                    "message": "Complete your profile and take a diagnostic assessment to unlock your Placement Readiness score.",
                    "type": "info",
                    "is_read": False,
                    "created_at": now,
                },
                {
                    "user_id": user.id,
                    "title": "AI Coach Ready",
                    "message": "Practice mock interviews and get tailored prep advice in the Career Coach tab.",
                    "type": "tip",
                    "is_read": False,
                    "created_at": now,
                },
            ]
            await db.notifications.insert_many(seed)
            docs = await db.notifications.find({"user_id": user.id}).sort("created_at", -1).limit(20).to_list(20)

        return [
            {
                "id": str(d["_id"]),
                "title": d.get("title", ""),
                "message": d.get("message", ""),
                "type": d.get("type", "info"),
                "is_read": d.get("is_read", False),
                "created_at": d.get("created_at", now).isoformat(),
            }
            for d in docs
        ]

    async def mark_as_read(self, user: UserResponse, notification_id: str) -> Dict[str, Any]:
        db = get_database()
        if db is not None:
            try:
                oid = ObjectId(notification_id)
                await db.notifications.update_one(
                    {"_id": oid, "user_id": user.id},
                    {"$set": {"is_read": True}}
                )
            except Exception:
                pass
        return {"status": "ok"}

    async def mark_all_as_read(self, user: UserResponse) -> Dict[str, Any]:
        db = get_database()
        if db is not None:
            await db.notifications.update_many(
                {"user_id": user.id},
                {"$set": {"is_read": True}}
            )
        return {"status": "ok"}

    async def get_achievements(self, user: UserResponse) -> Dict[str, Any]:
        db = get_database()
        profile = await profile_service.get_or_create_profile(user)
        verified_skills = sum(1 for s in profile.skills if s.is_verified)

        resume_count = 0
        roadmap_completed = 0
        if db is not None:
            resume_count = await db.resume_analyses.count_documents({"user_id": user.id})
            rm = await db.roadmaps.find_one({"user_id": user.id})
            if rm:
                for p in rm.get("phases", []):
                    for item in p.get("items", []):
                        if item.get("status") == "completed":
                            roadmap_completed += 1

        badges = [
            {
                "id": "profile-pioneer",
                "title": "Profile Pioneer",
                "description": "Reach at least 70% profile completeness.",
                "icon": "UserCheck",
                "tier": "bronze",
                "unlocked": profile.completeness_percentage >= 70,
                "progress": min(100, int((profile.completeness_percentage / 70) * 100)),
            },
            {
                "id": "skill-verifier",
                "title": "Verified Engineer",
                "description": "Pass at least 1 diagnostic skill assessment (≥70%).",
                "icon": "ShieldCheck",
                "tier": "silver",
                "unlocked": verified_skills >= 1,
                "progress": 100 if verified_skills >= 1 else 0,
            },
            {
                "id": "streak-master",
                "title": "Consistency Streak",
                "description": "Maintain a 3-day active preparation streak.",
                "icon": "Flame",
                "tier": "gold",
                "unlocked": user.streak_count >= 3,
                "progress": min(100, int((user.streak_count / 3) * 100)),
            },
            {
                "id": "resume-pro",
                "title": "ATS Optimizer",
                "description": "Analyze your resume using the AI Resume Analyzer.",
                "icon": "FileCheck",
                "tier": "silver",
                "unlocked": resume_count >= 1,
                "progress": 100 if resume_count >= 1 else 0,
            },
            {
                "id": "roadmap-scholar",
                "title": "Curriculum Finisher",
                "description": "Complete at least 5 topics in your Placement Roadmap.",
                "icon": "BookOpen",
                "tier": "gold",
                "unlocked": roadmap_completed >= 5,
                "progress": min(100, int((roadmap_completed / 5) * 100)),
            },
            {
                "id": "offer-contender",
                "title": "Offer Ready Contender",
                "description": "Verify 3+ core skills and complete 5+ roadmap modules.",
                "icon": "Trophy",
                "tier": "platinum",
                "unlocked": verified_skills >= 3 and roadmap_completed >= 5,
                "progress": min(100, int(((verified_skills + roadmap_completed) / 8) * 100)),
            },
        ]

        total_unlocked = sum(1 for b in badges if b["unlocked"])
        total_badges = len(badges)
        return {
            "achievements": badges,
            "total_unlocked": total_unlocked,
            "total_badges": total_badges,
            "overall_progress_percentage": int((total_unlocked / total_badges) * 100) if total_badges else 0,
        }


notification_service = NotificationService()
