from datetime import datetime, timezone
from typing import Dict, Any, List
from bson import ObjectId
from fastapi import HTTPException
from pydantic import BaseModel

from app.db.mongodb import get_database
from app.schemas.auth import UserResponse
from app.services.dashboard_service import dashboard_service


class SubmitAssessmentRequest(BaseModel):
    answers: Dict[str, int] = {}
    time_taken_seconds: int = 60


ASSESSMENTS_CATALOG: List[Dict[str, Any]] = [
    {
        "slug": "dsa-core",
        "title": "Data Structures & Algorithms Diagnostic",
        "skill_name": "Data Structures & Algorithms",
        "category": "core_cs",
        "description": "Evaluate asymptotic complexity, trees, graphs, hashing, and dynamic programming fundamentals.",
        "difficulty": "intermediate",
        "duration_minutes": 15,
        "passing_percentage": 70,
        "questions": [
            {
                "id": "dsa-1",
                "question": "What is the worst-case time complexity of searching for an element in a balanced Binary Search Tree (AVL / Red-Black)?",
                "options": ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
                "correct_index": 1,
                "explanation": "Balanced BSTs maintain height O(log n), guaranteeing O(log n) search in the worst case.",
            },
            {
                "id": "dsa-2",
                "question": "Which data structure combination enables O(1) get and O(1) put operations for an LRU Cache?",
                "options": ["Stack + Array", "Hash Map + Doubly Linked List", "Min-Heap + Queue", "Trie + Hash Set"],
                "correct_index": 1,
                "explanation": "A Hash Map gives O(1) key lookup while a Doubly Linked List gives O(1) node promotion and eviction.",
            },
            {
                "id": "dsa-3",
                "question": "Which graph traversal algorithm guarantees the shortest path in an unweighted graph?",
                "options": ["Depth-First Search (DFS)", "Breadth-First Search (BFS)", "Prim's Algorithm", "Kruskal's Algorithm"],
                "correct_index": 1,
                "explanation": "BFS explores vertices level by level, finding the shortest path by edge count in unweighted graphs.",
            },
            {
                "id": "dsa-4",
                "question": "What is the average time complexity of QuickSort?",
                "options": ["O(n)", "O(n log n)", "O(n^2)", "O(log n)"],
                "correct_index": 1,
                "explanation": "With good pivot selection, QuickSort partitions the array logarithmically, yielding O(n log n) average time.",
            },
        ],
    },
    {
        "slug": "dbms-sql",
        "title": "DBMS & SQL Query Optimization",
        "skill_name": "SQL",
        "category": "database",
        "description": "Test knowledge of ACID properties, B-Tree indexing, joins, and normalization.",
        "difficulty": "intermediate",
        "duration_minutes": 12,
        "passing_percentage": 70,
        "questions": [
            {
                "id": "sql-1",
                "question": "Which SQL clause filters groups created by GROUP BY?",
                "options": ["WHERE", "HAVING", "ORDER BY", "DISTINCT"],
                "correct_index": 1,
                "explanation": "WHERE filters rows before grouping; HAVING filters aggregated groups after GROUP BY.",
            },
            {
                "id": "sql-2",
                "question": "What does the 'I' in ACID stand for?",
                "options": ["Integrity", "Isolation", "Indexing", "Idempotency"],
                "correct_index": 1,
                "explanation": "ACID stands for Atomicity, Consistency, Isolation, Durability.",
            },
            {
                "id": "sql-3",
                "question": "Which data structure do most relational databases (PostgreSQL, MySQL InnoDB) use for default indexes?",
                "options": ["Hash Table", "B+ Tree", "Linked List", "Trie"],
                "correct_index": 1,
                "explanation": "B+ Trees support both fast equality lookups and range scans efficiently on disk pages.",
            },
        ],
    },
    {
        "slug": "system-design",
        "title": "System Design & Scalability",
        "skill_name": "System Design",
        "category": "system_design",
        "description": "Assess caching, load balancing, sharding, CAP theorem, and rate limiting concepts.",
        "difficulty": "advanced",
        "duration_minutes": 15,
        "passing_percentage": 70,
        "questions": [
            {
                "id": "sd-1",
                "question": "According to the CAP theorem, during a network partition a distributed data store must choose between:",
                "options": ["Consistency and Availability", "Consistency and Latency", "Availability and Durability", "Throughput and Security"],
                "correct_index": 0,
                "explanation": "During a partition (P), a system must trade off between Consistency (C) and Availability (A).",
            },
            {
                "id": "sd-2",
                "question": "Which caching strategy writes data to the cache and the database simultaneously?",
                "options": ["Write-Around", "Write-Back", "Write-Through", "Cache-Aside"],
                "correct_index": 2,
                "explanation": "Write-Through synchronously updates both cache and backing store on every write.",
            },
            {
                "id": "sd-3",
                "question": "Which algorithm is commonly used to implement burst-tolerant API rate limiting?",
                "options": ["Token Bucket", "Bubble Sort", "Dijkstra", "Bellman-Ford"],
                "correct_index": 0,
                "explanation": "Token Bucket allows controlled bursts up to bucket capacity while enforcing a steady refill rate.",
            },
        ],
    },
    {
        "slug": "os-core",
        "title": "Operating Systems & Concurrency",
        "skill_name": "Operating Systems",
        "category": "core_cs",
        "description": "Processes, threads, deadlocks, scheduling, and virtual memory management.",
        "difficulty": "beginner",
        "duration_minutes": 10,
        "passing_percentage": 70,
        "questions": [
            {
                "id": "os-1",
                "question": "Which of the following is NOT one of the four Coffman conditions for deadlock?",
                "options": ["Mutual Exclusion", "Hold and Wait", "Preemption", "Circular Wait"],
                "correct_index": 2,
                "explanation": "The 4 Coffman conditions are Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.",
            },
            {
                "id": "os-2",
                "question": "What do threads within the same process share?",
                "options": ["Stack and Registers", "Heap and Code Segment", "Program Counter only", "Nothing is shared"],
                "correct_index": 1,
                "explanation": "Threads share the process's heap, code, and open files, while each thread has its own stack and registers.",
            },
        ],
    },
]


class AssessmentService:
    def _find_assessment(self, slug: str) -> Dict[str, Any]:
        for a in ASSESSMENTS_CATALOG:
            if a["slug"] == slug:
                return a
        raise HTTPException(status_code=404, detail="Assessment not found.")

    async def list_assessments(self, user: UserResponse) -> List[Dict[str, Any]]:
        db = get_database()
        best_scores: Dict[str, int] = {}
        passed_map: Dict[str, bool] = {}

        if db is not None:
            cursor = db.assessment_attempts.find({"user_id": user.id})
            async for att in cursor:
                slug = att["slug"]
                sc = att.get("score_percentage", 0)
                if slug not in best_scores or sc > best_scores[slug]:
                    best_scores[slug] = sc
                if att.get("passed"):
                    passed_map[slug] = True

        return [
            {
                "slug": a["slug"],
                "title": a["title"],
                "skill_name": a["skill_name"],
                "category": a["category"],
                "description": a["description"],
                "difficulty": a["difficulty"],
                "duration_minutes": a["duration_minutes"],
                "passing_percentage": a["passing_percentage"],
                "question_count": len(a["questions"]),
                "user_best_score": best_scores.get(a["slug"]),
                "user_passed": passed_map.get(a["slug"], False),
            }
            for a in ASSESSMENTS_CATALOG
        ]

    async def get_assessment_test(self, slug: str) -> Dict[str, Any]:
        a = self._find_assessment(slug)
        return {
            "slug": a["slug"],
            "title": a["title"],
            "skill_name": a["skill_name"],
            "category": a["category"],
            "difficulty": a["difficulty"],
            "duration_minutes": a["duration_minutes"],
            "passing_percentage": a["passing_percentage"],
            "questions": [
                {
                    "id": q["id"],
                    "question": q["question"],
                    "question_text": q["question"],
                    "options": q["options"],
                }
                for q in a["questions"]
            ],
        }

    async def submit_assessment(
        self,
        user: UserResponse,
        slug: str,
        payload: SubmitAssessmentRequest,
    ) -> Dict[str, Any]:
        db = get_database()
        a = self._find_assessment(slug)
        questions = a["questions"]

        correct_count = 0
        review = []
        for q in questions:
            selected = payload.answers.get(q["id"])
            is_correct = selected == q["correct_index"]
            if is_correct:
                correct_count += 1
            review.append({
                "id": q["id"],
                "question_id": q["id"],
                "question": q["question"],
                "question_text": q["question"],
                "options": q["options"],
                "selected_index": selected,
                "user_selected_index": selected,
                "correct_index": q["correct_index"],
                "correct_option_index": q["correct_index"],
                "is_correct": is_correct,
                "explanation": q["explanation"],
            })

        total = len(questions) or 1
        score_pct = int((correct_count / total) * 100)
        passed = score_pct >= a["passing_percentage"]
        now = datetime.now(timezone.utc)

        attempt_doc = {
            "user_id": user.id,
            "slug": slug,
            "title": a["title"],
            "skill_name": a["skill_name"],
            "score_percentage": score_pct,
            "correct_count": correct_count,
            "total_questions": total,
            "passed": passed,
            "time_taken_seconds": payload.time_taken_seconds,
            "review": review,
            "created_at": now,
        }

        attempt_id = str(ObjectId())
        if db is not None:
            attempt_doc["_id"] = ObjectId(attempt_id)
            await db.assessment_attempts.insert_one(attempt_doc)

            # Mark skill verified in profile if passed
            if passed:
                prof = await db.profiles.find_one({"user_id": user.id})
                if prof:
                    skills = prof.get("skills", [])
                    found = False
                    for s in skills:
                        if s["name"].lower() == a["skill_name"].lower():
                            s["is_verified"] = True
                            found = True
                    if not found:
                        skills.append({
                            "name": a["skill_name"],
                            "category": a["category"],
                            "proficiency": "intermediate",
                            "is_verified": True,
                        })
                    await db.profiles.update_one(
                        {"user_id": user.id},
                        {"$set": {"skills": skills, "updated_at": now}}
                    )

            await dashboard_service.log_activity(
                user_id=user.id,
                activity_type="assessment_submitted",
                title=f"Completed {a['title']}",
                description=f"Scored {score_pct}% ({'Passed' if passed else 'Needs Review'})",
            )

        return {
            "attempt_id": attempt_id,
            "slug": slug,
            "assessment_slug": slug,
            "title": a["title"],
            "assessment_title": a["title"],
            "skill_name": a["skill_name"],
            "skill_verified": passed,
            "score_percentage": score_pct,
            "percentage": score_pct,
            "correct_count": correct_count,
            "correct_answers_count": correct_count,
            "total_questions": total,
            "passed": passed,
            "time_taken_seconds": payload.time_taken_seconds,
            "review": review,
            "question_reviews": review,
            "created_at": now.isoformat(),
        }

    async def get_attempt_result(self, user: UserResponse, attempt_id: str) -> Dict[str, Any]:
        db = get_database()
        if db is None:
            raise HTTPException(status_code=404, detail="Attempt not found.")
        try:
            oid = ObjectId(attempt_id)
        except Exception:
            raise HTTPException(status_code=404, detail="Invalid attempt ID.")

        doc = await db.assessment_attempts.find_one({"_id": oid, "user_id": user.id})
        if not doc:
            raise HTTPException(status_code=404, detail="Assessment attempt not found.")

        review = doc.get("review", [])
        return {
            "attempt_id": str(doc["_id"]),
            "slug": doc["slug"],
            "assessment_slug": doc["slug"],
            "title": doc["title"],
            "assessment_title": doc["title"],
            "skill_name": doc["skill_name"],
            "skill_verified": doc["passed"],
            "score_percentage": doc["score_percentage"],
            "percentage": doc["score_percentage"],
            "correct_count": doc["correct_count"],
            "correct_answers_count": doc["correct_count"],
            "total_questions": doc["total_questions"],
            "passed": doc["passed"],
            "time_taken_seconds": doc.get("time_taken_seconds", 0),
            "review": review,
            "question_reviews": review,
            "created_at": doc.get("created_at", datetime.now(timezone.utc)).isoformat(),
        }


assessment_service = AssessmentService()
