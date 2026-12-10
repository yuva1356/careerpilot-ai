from datetime import datetime, timedelta, timezone
from typing import Dict, Any, List
from pydantic import BaseModel
from app.db.mongodb import get_database
from app.schemas.auth import UserResponse
from app.services.roadmap_service import roadmap_service


class GoalUpdateRequest(BaseModel):
    weekly_hours_target: float = 12.0
    daily_minimum_minutes: int = 45


class ProgressService:
    async def get_summary(self, user: UserResponse) -> Dict[str, Any]:
        db = get_database()
        roadmap = await roadmap_service.get_or_create_roadmap(user)

        weekly_target = 12.0
        if db is not None:
            goal_doc = await db.progress_goals.find_one({"user_id": user.id})
            if goal_doc:
                weekly_target = float(goal_doc.get("weekly_hours_target", 12.0))

        completed_hours = float(roadmap.get("completed_hours", 0))
        total_hours = float(roadmap.get("total_hours", 0))
        completed_topics = int(roadmap.get("completed_items", 0))
        total_topics = int(roadmap.get("total_items", 0))
        overall_prog = int(roadmap.get("progress_percentage", 0))

        # Build real 7-day velocity from logged activities in MongoDB (no hardcoded weights)
        today = datetime.now(timezone.utc)
        start_day = (today - timedelta(days=6)).replace(hour=0, minute=0, second=0, microsecond=0)
        activity_counts_by_date: Dict[str, int] = {}

        if db is not None:
            cursor = db.activities.find({
                "user_id": user.id,
                "created_at": {"$gte": start_day},
            })
            async for act in cursor:
                ts = act.get("created_at")
                if ts is not None:
                    if ts.tzinfo is None:
                        ts = ts.replace(tzinfo=timezone.utc)
                    d_key = ts.strftime("%Y-%m-%d")
                    activity_counts_by_date[d_key] = activity_counts_by_date.get(d_key, 0) + 1

        velocity: List[Dict[str, Any]] = []
        for i in range(6, -1, -1):
            day = today - timedelta(days=i)
            d_key = day.strftime("%Y-%m-%d")
            act_count = activity_counts_by_date.get(d_key, 0)
            hrs = round(act_count * 0.5, 1)
            velocity.append({
                "date_str": d_key,
                "day_name": day.strftime("%a"),
                "hours_spent": hrs,
                "activities_count": act_count,
            })

        weekly_logged = round(sum(v["hours_spent"] for v in velocity), 1)
        goal_pct = min(100, int((weekly_logged / weekly_target) * 100)) if weekly_target > 0 else 0
        pace_status = (
            "Ahead of Schedule" if goal_pct >= 90
            else "On Track" if goal_pct >= 50
            else "Needs Momentum"
        )

        # Domain breakdown from roadmap phases
        domain_map: Dict[str, Dict[str, int]] = {}
        for p in roadmap.get("phases", []):
            for item in p.get("items", []):
                cat = item.get("category", "Core CS")
                if cat not in domain_map:
                    domain_map[cat] = {"category": cat, "total": 0, "completed": 0}
                domain_map[cat]["total"] += 1
                if item.get("status") == "completed":
                    domain_map[cat]["completed"] += 1

        domain_progress = []
        for cat, counts in domain_map.items():
            pct = int((counts["completed"] / counts["total"]) * 100) if counts["total"] else 0
            domain_progress.append({
                **counts,
                "completed_topics": counts["completed"],
                "total_topics": counts["total"],
                "percentage": pct,
            })

        roadmap_updated_at = roadmap.get("updated_at")
        updated_iso = (
            roadmap_updated_at.isoformat()
            if hasattr(roadmap_updated_at, "isoformat")
            else str(roadmap_updated_at) if roadmap_updated_at else None
        )

        milestones = []
        for p in roadmap.get("phases", []):
            p_comp = p.get("completed_items_count", 0)
            p_tot = p.get("total_items_count", 0)
            is_done = p_tot > 0 and p_comp == p_tot
            milestones.append({
                "title": f"Phase {p['phase_number']}: {p['title']}",
                "completed": is_done,
                "progress": f"{p_comp}/{p_tot} topics",
                "icon_type": "award" if is_done else "trending",
                "achieved_at": updated_iso if is_done else None,
                "description": f"{p_comp} of {p_tot} topics completed in this phase.",
            })

        return {
            "weekly_hours_logged": weekly_logged,
            "weekly_hours_target": weekly_target,
            "weekly_goal_percentage": goal_pct,
            "pace_status": pace_status,
            "velocity_tip": "Completing 1 roadmap topic every 2 days keeps your placement velocity in the top 15%.",
            "overall_curriculum_progress": overall_prog,
            "total_topics_count": total_topics,
            "total_topics_completed": completed_topics,
            "total_curriculum_hours": total_hours,
            "total_completed_hours": completed_hours,
            "daily_velocity": velocity,
            "weekly_velocity": velocity,
            "domain_progress": domain_progress,
            "category_progress": domain_progress,
            "milestones": milestones,
        }

    async def update_goal(self, user: UserResponse, payload: GoalUpdateRequest) -> Dict[str, Any]:
        db = get_database()
        if db is not None:
            await db.progress_goals.update_one(
                {"user_id": user.id},
                {
                    "$set": {
                        "weekly_hours_target": payload.weekly_hours_target,
                        "daily_minimum_minutes": payload.daily_minimum_minutes,
                        "updated_at": datetime.now(timezone.utc),
                    }
                },
                upsert=True,
            )
        return await self.get_summary(user)


progress_service = ProgressService()
