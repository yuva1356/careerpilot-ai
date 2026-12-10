import copy
from datetime import datetime, timezone
from typing import Dict, Any, List
from fastapi import HTTPException
from pydantic import BaseModel
from app.db.mongodb import get_database
from app.schemas.auth import UserResponse
from app.services.profile_service import profile_service
from app.services.dashboard_service import dashboard_service


class RoadmapStatusUpdate(BaseModel):
    status: str  # not_started | in_progress | completed


DEFAULT_PHASES = [
    {
        "phase_number": 1,
        "title": "Data Structures & Algorithmic Foundations",
        "goal": "Master arrays, hashing, recursion, trees, and graphs for online coding assessments.",
        "items": [
            {
                "id": "p1-arrays-hashing",
                "title": "Arrays, Two Pointers & Sliding Window",
                "description": "Solve 20+ medium problems covering prefix sums, sliding windows, and hash maps.",
                "category": "Core CS",
                "estimated_hours": 6,
                "status": "not_started",
                "resources": [
                    {"title": "NeetCode Arrays & Hashing", "type": "practice", "url": "https://neetcode.io/roadmap"}
                ],
            },
            {
                "id": "p1-trees-graphs",
                "title": "Trees, BFS/DFS & Shortest Path",
                "description": "Implement binary tree traversals, topological sort, and Dijkstra's algorithm.",
                "category": "Core CS",
                "estimated_hours": 8,
                "status": "not_started",
                "resources": [
                    {"title": "Graph Algorithms Visualized", "type": "documentation", "url": "https://cp-algorithms.com/"}
                ],
            },
            {
                "id": "p1-dp",
                "title": "Dynamic Programming Patterns",
                "description": "Master 0/1 Knapsack, LIS, LCS, and memoization vs tabulation.",
                "category": "Core CS",
                "estimated_hours": 8,
                "status": "not_started",
                "resources": [
                    {"title": "DP Patterns Guide", "type": "practice", "url": "https://leetcode.com/problemset/"}
                ],
            },
        ],
    },
    {
        "phase_number": 2,
        "title": "Core CS & Database Systems",
        "goal": "Solidify OS, DBMS, SQL querying, and Object-Oriented Design for technical interviews.",
        "items": [
            {
                "id": "p2-dbms-sql",
                "title": "SQL Joins, Indexing & ACID Transactions",
                "description": "Practice complex aggregations, B-Tree indexing, and normalization tradeoffs.",
                "category": "Database",
                "estimated_hours": 5,
                "status": "not_started",
                "resources": [
                    {"title": "SQLBolt Interactive Exercises", "type": "practice", "url": "https://sqlbolt.com/"}
                ],
            },
            {
                "id": "p2-os-cn",
                "title": "Operating Systems & Concurrency",
                "description": "Processes vs threads, deadlocks, virtual memory, and mutex/semaphore locks.",
                "category": "Core CS",
                "estimated_hours": 5,
                "status": "not_started",
                "resources": [
                    {"title": "OS Interview Notes", "type": "documentation", "url": "https://pages.cs.wisc.edu/~remzi/OSTEP/"}
                ],
            },
        ],
    },
    {
        "phase_number": 3,
        "title": "System Design & Production Architecture",
        "goal": "Learn scalable backend architecture, caching, load balancing, and API design.",
        "items": [
            {
                "id": "p3-hld",
                "title": "Caching (Redis), Load Balancing & Rate Limiting",
                "description": "Design URL shorteners, rate limiters, and distributed caches.",
                "category": "System Design",
                "estimated_hours": 6,
                "status": "not_started",
                "resources": [
                    {"title": "System Design Primer", "type": "documentation", "url": "https://github.com/donnemartin/system-design-primer"}
                ],
            },
            {
                "id": "p3-lld",
                "title": "Low-Level Design & SOLID Principles",
                "description": "Implement clean OOP designs (Parking Lot, LRU Cache, Notification Engine).",
                "category": "System Design",
                "estimated_hours": 5,
                "status": "not_started",
                "resources": [
                    {"title": "Refactoring Guru Patterns", "type": "documentation", "url": "https://refactoring.guru/design-patterns"}
                ],
            },
        ],
    },
    {
        "phase_number": 4,
        "title": "Resume Polish & Mock Interviews",
        "goal": "Quantify project impact with Google XYZ bullets and complete timed mock rounds.",
        "items": [
            {
                "id": "p4-resume",
                "title": "ATS Resume Audit & XYZ Bullet Rewrite",
                "description": "Achieve 80+ ATS score using the AI Resume Analyzer.",
                "category": "Career",
                "estimated_hours": 2,
                "status": "not_started",
                "resources": [],
            },
            {
                "id": "p4-mock",
                "title": "Mock Technical & Behavioral Interviews",
                "description": "Practice STAR behavioral answers and live coding explanations with AI Coach.",
                "category": "Career",
                "estimated_hours": 4,
                "status": "not_started",
                "resources": [],
            },
        ],
    },
]


class RoadmapService:
    def _recalculate_stats(self, doc: Dict[str, Any]) -> Dict[str, Any]:
        phases = doc.get("phases", [])
        total_items = 0
        completed_items = 0
        total_hours = 0
        completed_hours = 0

        for p in phases:
            items = p.get("items", [])
            p_total = len(items)
            p_comp = sum(1 for i in items if i.get("status") == "completed")
            p["total_items_count"] = p_total
            p["completed_items_count"] = p_comp
            total_items += p_total
            completed_items += p_comp
            for i in items:
                hrs = i.get("estimated_hours", 2)
                total_hours += hrs
                if i.get("status") == "completed":
                    completed_hours += hrs

        doc["total_items"] = total_items
        doc["completed_items"] = completed_items
        doc["total_hours"] = total_hours
        doc["completed_hours"] = completed_hours
        doc["progress_percentage"] = int((completed_items / total_items) * 100) if total_items else 0
        return doc

    async def get_or_create_roadmap(self, user: UserResponse) -> Dict[str, Any]:
        db = get_database()
        profile = await profile_service.get_or_create_profile(user)
        target_role = profile.career_goals.target_roles[0] if profile.career_goals.target_roles else "Software Development Engineer"
        target_companies = profile.target_companies or ["Google", "Amazon"]

        if db is None:
            doc = {
                "user_id": user.id,
                "title": f"{target_role} Placement Roadmap",
                "target_role": target_role,
                "target_companies": target_companies,
                "phases": copy.deepcopy(DEFAULT_PHASES),
            }
            return self._recalculate_stats(doc)

        doc = await db.roadmaps.find_one({"user_id": user.id})
        if not doc:
            now = datetime.now(timezone.utc)
            doc = {
                "user_id": user.id,
                "title": f"{target_role} Placement Roadmap",
                "target_role": target_role,
                "target_companies": target_companies,
                "phases": copy.deepcopy(DEFAULT_PHASES),
                "created_at": now,
                "updated_at": now,
            }
            self._recalculate_stats(doc)
            await db.roadmaps.insert_one(doc)
        else:
            doc["target_role"] = target_role
            doc["target_companies"] = target_companies
            self._recalculate_stats(doc)

        doc.pop("_id", None)
        return doc

    async def update_item_status(self, user: UserResponse, item_id: str, new_status: str) -> Dict[str, Any]:
        db = get_database()
        if new_status not in ("not_started", "in_progress", "completed"):
            raise HTTPException(status_code=400, detail="Invalid status value.")

        doc = await self.get_or_create_roadmap(user)
        found = False
        item_title = item_id
        for p in doc.get("phases", []):
            for item in p.get("items", []):
                if item["id"] == item_id:
                    item["status"] = new_status
                    item_title = item.get("title", item_id)
                    found = True
                    break

        if not found:
            raise HTTPException(status_code=404, detail="Roadmap item not found.")

        self._recalculate_stats(doc)
        if db is not None:
            await db.roadmaps.update_one(
                {"user_id": user.id},
                {"$set": {"phases": doc["phases"], "updated_at": datetime.now(timezone.utc)}}
            )
            if new_status == "completed":
                await dashboard_service.log_activity(
                    user_id=user.id,
                    activity_type="roadmap_completed",
                    title=f"Completed Roadmap Topic: {item_title}",
                    description="Updated placement curriculum progress.",
                )
        return doc


roadmap_service = RoadmapService()
