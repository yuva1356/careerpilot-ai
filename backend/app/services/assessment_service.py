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
            {
                "id": "dsa-5",
                "question": "Which technique detects a cycle in a singly linked list in O(1) extra space?",
                "options": ["Hash Set", "Floyd's Tortoise and Hare", "Binary Search", "Topological Sort"],
                "correct_index": 1,
                "explanation": "Slow and fast pointers moving at 1x and 2x speed will meet inside a cycle using O(1) space.",
            },
            {
                "id": "dsa-6",
                "question": "Which algorithm finds shortest paths from a single source in a graph with non-negative edge weights?",
                "options": ["Kruskal's Algorithm", "Dijkstra's Algorithm", "Floyd-Warshall", "Kosaraju's Algorithm"],
                "correct_index": 1,
                "explanation": "Dijkstra's greedy priority-queue approach computes shortest paths for non-negative weights in O((V + E) log V).",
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
            {
                "id": "sql-4",
                "question": "Which normal form eliminates transitive dependencies of non-key attributes on the primary key?",
                "options": ["1NF", "2NF", "3NF", "4NF"],
                "correct_index": 2,
                "explanation": "Third Normal Form (3NF) requires no non-prime attribute to be transitively dependent on a candidate key.",
            },
            {
                "id": "sql-5",
                "question": "Which JOIN returns all rows from the left table and matching rows from the right table (NULL when unmatched)?",
                "options": ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "SELF JOIN"],
                "correct_index": 1,
                "explanation": "LEFT JOIN preserves every row from the left table and fills unmatched right columns with NULL.",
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
            {
                "id": "sd-4",
                "question": "What does consistent hashing primarily minimize when nodes are added or removed in a distributed cache?",
                "options": ["CPU clock skew", "Number of keys remapped", "Network packet size", "TLS handshake latency"],
                "correct_index": 1,
                "explanation": "Consistent hashing only remaps ~K/N keys on average when a node joins or leaves the ring.",
            },
            {
                "id": "sd-5",
                "question": "Which pattern prevents cascading failures when a downstream microservice becomes unresponsive?",
                "options": ["Circuit Breaker", "Singleton", "Observer", "Factory Method"],
                "correct_index": 0,
                "explanation": "A Circuit Breaker trips open after repeated failures, failing fast so the struggling service can recover.",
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
            {
                "id": "os-3",
                "question": "Which CPU scheduling algorithm can suffer from starvation of long processes?",
                "options": ["Round Robin", "First-Come First-Served", "Shortest Job First (SJF)", "FIFO"],
                "correct_index": 2,
                "explanation": "In SJF, continuous arrival of shorter jobs can indefinitely delay long processes (starvation).",
            },
            {
                "id": "os-4",
                "question": "What hardware component caches recent virtual-to-physical page translations?",
                "options": ["ALU", "TLB (Translation Lookaside Buffer)", "DMA Controller", "Northbridge"],
                "correct_index": 1,
                "explanation": "The TLB is a fast associative cache inside the MMU that speeds up virtual address translation.",
            },
            {
                "id": "os-5",
                "question": "What phenomenon occurs when a system spends more time swapping pages than executing instructions?",
                "options": ["Deadlock", "Thrashing", "Spooling", "Fragmentation"],
                "correct_index": 1,
                "explanation": "Thrashing happens when working sets exceed available RAM, causing constant page faults.",
            },
        ],
    },
    {
        "slug": "python-backend",
        "title": "Python & Backend API Engineering",
        "skill_name": "Python",
        "category": "programming",
        "description": "Evaluate Python internals, async I/O, REST APIs, and backend security best practices.",
        "difficulty": "intermediate",
        "duration_minutes": 12,
        "passing_percentage": 70,
        "questions": [
            {
                "id": "py-1",
                "question": "What is the average time complexity of checking membership (`x in s`) in a Python `set` or `dict`?",
                "options": ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
                "correct_index": 0,
                "explanation": "Python dicts and sets are hash tables, providing O(1) average-case membership lookup.",
            },
            {
                "id": "py-2",
                "question": "Why is `async def` with `await` well-suited for I/O-bound FastAPI endpoints?",
                "options": ["It bypasses TCP", "It lets the event loop handle other requests while waiting on I/O", "It compiles Python to C", "It disables garbage collection"],
                "correct_index": 1,
                "explanation": "Non-blocking coroutines yield control back to the asyncio event loop during DB or HTTP I/O.",
            },
            {
                "id": "py-3",
                "question": "Which HTTP status code is most appropriate when a client sends invalid JSON fields failing schema validation?",
                "options": ["200 OK", "302 Found", "422 Unprocessable Entity", "500 Internal Server Error"],
                "correct_index": 2,
                "explanation": "FastAPI/Pydantic returns 422 when request syntax is valid JSON but fails semantic/schema validation.",
            },
            {
                "id": "py-4",
                "question": "What does Python's `with` statement guarantee when opening files or database connections?",
                "options": ["Faster disk I/O", "Automatic resource cleanup via __exit__ even on exceptions", "Multithreaded execution", "Zero memory usage"],
                "correct_index": 1,
                "explanation": "Context managers guarantee cleanup (__exit__) whether the block finishes normally or raises.",
            },
            {
                "id": "py-5",
                "question": "Which algorithm should be used to hash user passwords before storing them in a database?",
                "options": ["SHA-256 without salt", "Base64 encoding", "bcrypt or Argon2", "MD5"],
                "correct_index": 2,
                "explanation": "Slow, salted adaptive KDFs like bcrypt or Argon2 resist brute-force and rainbow-table attacks.",
            },
        ],
    },
    {
        "slug": "react-frontend",
        "title": "React & Modern Frontend",
        "skill_name": "React",
        "category": "frontend",
        "description": "Test React hooks, state updates, rendering behavior, and browser performance fundamentals.",
        "difficulty": "intermediate",
        "duration_minutes": 12,
        "passing_percentage": 70,
        "questions": [
            {
                "id": "react-1",
                "question": "Why should list items in React have a stable, unique `key` prop instead of using the array index when items reorder?",
                "options": ["Keys style the DOM", "Stable keys help React reconcile which items changed, moved, or were removed", "React throws a syntax error without numeric keys", "Keys enable CSS Grid"],
                "correct_index": 1,
                "explanation": "Index keys break component state and DOM reuse when items are inserted, deleted, or reordered.",
            },
            {
                "id": "react-2",
                "question": "When does a `useEffect(() => { ... }, [])` hook run in a React function component?",
                "options": ["Before every render", "Once after initial mount (and cleanup on unmount)", "Only when props change", "Only on button clicks"],
                "correct_index": 1,
                "explanation": "An empty dependency array [] runs the effect once after mount and its cleanup on unmount.",
            },
            {
                "id": "react-3",
                "question": "What is the safest way to update state that depends on the previous state value?",
                "options": ["setCount(count + 1) three times", "setCount(prev => prev + 1)", "Mutate state directly", "Reload the page"],
                "correct_index": 1,
                "explanation": "Functional updates receive the latest queued state, preventing stale-closure bugs during batched updates.",
            },
            {
                "id": "react-4",
                "question": "Which hook memoizes an expensive computed value between renders unless its dependencies change?",
                "options": ["useRef", "useMemo", "useId", "useLayoutEffect"],
                "correct_index": 1,
                "explanation": "useMemo caches the result of a computation and recomputes only when dependencies change.",
            },
            {
                "id": "react-5",
                "question": "What does `AbortController` help prevent in data-fetching `useEffect` hooks?",
                "options": ["CORS headers", "Race conditions and stale updates from unmounted/superseded requests", "CSS layout shifts", "JWT expiration"],
                "correct_index": 1,
                "explanation": "Aborting in-flight fetches in cleanup prevents outdated responses from overwriting newer state.",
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
