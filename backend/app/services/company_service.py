from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
from fastapi import HTTPException
from app.db.mongodb import get_database
from app.schemas.auth import UserResponse
from app.services.profile_service import profile_service

DEFAULT_COMPANIES: List[Dict[str, Any]] = [
    {
        "slug": "google",
        "name": "Google",
        "tier": "Tier 1",
        "industry": "Cloud & Search",
        "location": "Bangalore / Hyderabad",
        "ctc_range": "30 - 52 LPA",
        "description": "Global leader in search, cloud infrastructure, and AI engineering. Known for rigorous DSA, system design, and Googleyness interviews.",
        "required_skills": [
            {"name": "Data Structures & Algorithms", "category": "Core CS", "proficiency": "advanced"},
            {"name": "System Design", "category": "System Design", "proficiency": "intermediate"},
            {"name": "Python", "category": "Programming", "proficiency": "intermediate"},
            {"name": "SQL", "category": "Database", "proficiency": "intermediate"},
            {"name": "Operating Systems", "category": "Core CS", "proficiency": "intermediate"},
        ],
        "hiring_rounds": ["Online Assessment (2 DSA)", "Technical Round 1 (DSA)", "Technical Round 2 (DSA + Design)", "Googleyness & Leadership"],
    },
    {
        "slug": "amazon",
        "name": "Amazon",
        "tier": "Tier 1",
        "industry": "E-Commerce & AWS",
        "location": "Bangalore / Chennai / Hyderabad",
        "ctc_range": "26 - 45 LPA",
        "description": "E-commerce and cloud giant evaluating candidates on scalable problem solving and Amazon Leadership Principles.",
        "required_skills": [
            {"name": "Data Structures & Algorithms", "category": "Core CS", "proficiency": "advanced"},
            {"name": "OOP", "category": "Core CS", "proficiency": "intermediate"},
            {"name": "DBMS", "category": "Database", "proficiency": "intermediate"},
            {"name": "AWS", "category": "Cloud & DevOps", "proficiency": "beginner"},
            {"name": "Java", "category": "Programming", "proficiency": "intermediate"},
        ],
        "hiring_rounds": ["OA (Coding + Work Style)", "Technical Round 1", "Technical Round 2", "Bar Raiser + LP"],
    },
    {
        "slug": "microsoft",
        "name": "Microsoft",
        "tier": "Tier 1",
        "industry": "Enterprise & Cloud",
        "location": "Hyderabad / Noida / Bangalore",
        "ctc_range": "28 - 48 LPA",
        "description": "Global software leader building Azure, Microsoft 365, and developer ecosystems.",
        "required_skills": [
            {"name": "Data Structures & Algorithms", "category": "Core CS", "proficiency": "advanced"},
            {"name": "System Design", "category": "System Design", "proficiency": "intermediate"},
            {"name": "C++", "category": "Programming", "proficiency": "intermediate"},
            {"name": "Operating Systems", "category": "Core CS", "proficiency": "intermediate"},
            {"name": "DBMS", "category": "Database", "proficiency": "intermediate"},
        ],
        "hiring_rounds": ["Codility OA", "Technical Round 1", "Technical Round 2", "AA (As Appropriate) Round"],
    },
    {
        "slug": "atlassian",
        "name": "Atlassian",
        "tier": "Tier 1",
        "industry": "Developer Productivity",
        "location": "Bangalore / Remote",
        "ctc_range": "35 - 55 LPA",
        "description": "Makers of Jira, Confluence, and Bitbucket. Values clean, maintainable code and practical system design.",
        "required_skills": [
            {"name": "Data Structures & Algorithms", "category": "Core CS", "proficiency": "intermediate"},
            {"name": "System Design", "category": "System Design", "proficiency": "intermediate"},
            {"name": "REST API", "category": "Backend", "proficiency": "intermediate"},
            {"name": "Git", "category": "Cloud & DevOps", "proficiency": "intermediate"},
        ],
        "hiring_rounds": ["HackerRank OA", "Code Design Round", "Data Structures Round", "Values & Management"],
    },
    {
        "slug": "razorpay",
        "name": "Razorpay",
        "tier": "Startup",
        "industry": "FinTech",
        "location": "Bangalore",
        "ctc_range": "20 - 34 LPA",
        "description": "India's leading full-stack payments and banking platform for businesses.",
        "required_skills": [
            {"name": "React", "category": "Frontend", "proficiency": "intermediate"},
            {"name": "Node.js", "category": "Backend", "proficiency": "intermediate"},
            {"name": "SQL", "category": "Database", "proficiency": "intermediate"},
            {"name": "Microservices", "category": "System Design", "proficiency": "intermediate"},
        ],
        "hiring_rounds": ["Machine Coding Round", "Technical Deep Dive", "Hiring Manager Round"],
    },
    {
        "slug": "tcs-digital",
        "name": "TCS Digital",
        "tier": "Service",
        "industry": "IT Consulting",
        "location": "Pan-India",
        "ctc_range": "7 - 9 LPA",
        "description": "Digital transformation wing of Tata Consultancy Services focusing on cloud, AI, and full-stack engineering.",
        "required_skills": [
            {"name": "Python", "category": "Programming", "proficiency": "intermediate"},
            {"name": "SQL", "category": "Database", "proficiency": "intermediate"},
            {"name": "OOP", "category": "Core CS", "proficiency": "intermediate"},
        ],
        "hiring_rounds": ["TCS NQT", "Technical Interview", "HR Interview"],
    },
    {
        "slug": "uber",
        "name": "Uber",
        "tier": "Tier 1",
        "industry": "Mobility & Distributed Systems",
        "location": "Bangalore / Hyderabad",
        "ctc_range": "34 - 56 LPA",
        "description": "Real-time mobility and delivery platform known for high-scale distributed systems, geo-indexing, and algorithmic interviews.",
        "required_skills": [
            {"name": "Data Structures & Algorithms", "category": "Core CS", "proficiency": "advanced"},
            {"name": "System Design", "category": "System Design", "proficiency": "advanced"},
            {"name": "Microservices", "category": "System Design", "proficiency": "intermediate"},
            {"name": "SQL", "category": "Database", "proficiency": "intermediate"},
        ],
        "hiring_rounds": ["CodeSignal OA", "DSA Round", "Architecture & Concurrency", "Hiring Manager"],
    },
    {
        "slug": "adobe",
        "name": "Adobe",
        "tier": "Tier 1",
        "industry": "Creative Cloud & SaaS",
        "location": "Noida / Bangalore",
        "ctc_range": "24 - 42 LPA",
        "description": "Digital media and cloud software leader focusing on C++/Java/Web engineering, OS fundamentals, and clean problem solving.",
        "required_skills": [
            {"name": "Data Structures & Algorithms", "category": "Core CS", "proficiency": "intermediate"},
            {"name": "C++", "category": "Programming", "proficiency": "intermediate"},
            {"name": "Operating Systems", "category": "Core CS", "proficiency": "intermediate"},
            {"name": "OOP", "category": "Core CS", "proficiency": "intermediate"},
        ],
        "hiring_rounds": ["Online Assessment", "Technical Round 1", "Technical Round 2", "Director / HR"],
    },
    {
        "slug": "flipkart",
        "name": "Flipkart",
        "tier": "Tier 1",
        "industry": "E-Commerce",
        "location": "Bangalore",
        "ctc_range": "26 - 40 LPA",
        "description": "India's leading e-commerce marketplace featuring practical machine-coding rounds and scalable backend design.",
        "required_skills": [
            {"name": "Data Structures & Algorithms", "category": "Core CS", "proficiency": "advanced"},
            {"name": "OOP", "category": "Core CS", "proficiency": "advanced"},
            {"name": "System Design", "category": "System Design", "proficiency": "intermediate"},
            {"name": "Java", "category": "Programming", "proficiency": "intermediate"},
        ],
        "hiring_rounds": ["Machine Coding Round", "Problem Solving & DSA", "System Design", "Hiring Manager"],
    },
    {
        "slug": "salesforce",
        "name": "Salesforce",
        "tier": "Tier 1",
        "industry": "Enterprise CRM & Cloud",
        "location": "Hyderabad / Bangalore",
        "ctc_range": "25 - 42 LPA",
        "description": "World's #1 CRM cloud platform evaluating core CS, multi-tenant database design, and full-stack engineering.",
        "required_skills": [
            {"name": "Data Structures & Algorithms", "category": "Core CS", "proficiency": "intermediate"},
            {"name": "Java", "category": "Programming", "proficiency": "intermediate"},
            {"name": "DBMS", "category": "Database", "proficiency": "intermediate"},
            {"name": "REST API", "category": "Backend", "proficiency": "intermediate"},
        ],
        "hiring_rounds": ["HackerRank OA", "Technical Round 1", "System & DB Design", "Values / Manager"],
    },
    {
        "slug": "zoho",
        "name": "Zoho",
        "tier": "Product",
        "industry": "SaaS & Business Suite",
        "location": "Chennai / Tenkasi",
        "ctc_range": "8 - 14 LPA",
        "description": "Bootstrapped global SaaS powerhouse famous for C/Java/Python fundamentals and multi-round hands-on coding.",
        "required_skills": [
            {"name": "Data Structures & Algorithms", "category": "Core CS", "proficiency": "intermediate"},
            {"name": "Java", "category": "Programming", "proficiency": "intermediate"},
            {"name": "OOP", "category": "Core CS", "proficiency": "intermediate"},
            {"name": "SQL", "category": "Database", "proficiency": "intermediate"},
        ],
        "hiring_rounds": ["Aptitude + C/Java Output", "Basic Programming", "Advanced Application Design", "HR"],
    },
    {
        "slug": "infosys-sp",
        "name": "Infosys Specialist Programmer",
        "tier": "Service",
        "industry": "IT Consulting",
        "location": "Pan-India",
        "ctc_range": "9.5 - 12 LPA",
        "description": "High-impact engineering track at Infosys for competitive coders and full-stack cloud specialists.",
        "required_skills": [
            {"name": "Data Structures & Algorithms", "category": "Core CS", "proficiency": "intermediate"},
            {"name": "Python", "category": "Programming", "proficiency": "intermediate"},
            {"name": "SQL", "category": "Database", "proficiency": "intermediate"},
            {"name": "REST API", "category": "Backend", "proficiency": "beginner"},
        ],
        "hiring_rounds": ["HackWithInfy / SP Coding Test", "Technical Deep Dive", "HR"],
    },
]


class CompanyService:
    async def _ensure_seed(self):
        db = get_database()
        if db is None:
            return
        existing_slugs = {
            doc.get("slug")
            async for doc in db.companies.find({}, {"slug": 1})
        }
        missing = [dict(c) for c in DEFAULT_COMPANIES if c["slug"] not in existing_slugs]
        if missing:
            await db.companies.insert_many(missing)

    def _compute_match(self, company: Dict[str, Any], student_skills: List[str]) -> int:
        req = company.get("required_skills", [])
        if not req:
            return 75
        student_set = {s.lower() for s in student_skills}
        matched = sum(1 for r in req if r["name"].lower() in student_set)
        return int((matched / len(req)) * 100)

    async def list_companies(
        self,
        user: Optional[UserResponse] = None,
        search: Optional[str] = None,
        industry: Optional[str] = None,
        tier: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        db = get_database()
        student_skills: List[str] = []
        student_skill_map: Dict[str, str] = {}
        targeted: List[str] = []
        prof_rank = {"beginner": 1, "intermediate": 2, "advanced": 3}

        if user is not None:
            prof = await profile_service.get_or_create_profile(user)
            student_skills = [s.name for s in prof.skills]
            student_skill_map = {s.name.lower(): s.proficiency for s in prof.skills}
            targeted = [t.lower() for t in prof.target_companies]

        if db is not None:
            await self._ensure_seed()
            query: Dict[str, Any] = {}
            if search:
                query["name"] = {"$regex": search, "$options": "i"}
            if industry:
                query["industry"] = industry
            if tier:
                query["tier"] = tier
            docs = await db.companies.find(query).to_list(100)
        else:
            docs = DEFAULT_COMPANIES

        results = []
        student_set = {s.lower() for s in student_skills}
        for d in docs:
            raw_req_skills = d.get("required_skills", [])
            req_skills = []
            matched_cnt = 0
            for r in raw_req_skills:
                r_name = r.get("name") or r.get("skill_name") or ""
                r_prof = r.get("proficiency") or r.get("minimum_proficiency") or "intermediate"
                s_level = student_skill_map.get(r_name.lower()) if user is not None else None
                if s_level is None:
                    s_status = "missing"
                elif prof_rank.get(s_level, 0) >= prof_rank.get(r_prof, 2):
                    s_status = "matched"
                    matched_cnt += 1
                else:
                    s_status = "needs_upgrade"
                req_skills.append({
                    "name": r_name,
                    "skill_name": r_name,
                    "category": r.get("category", "Core CS"),
                    "proficiency": r_prof,
                    "minimum_proficiency": r_prof,
                    "student_level": s_level,
                    "student_status": s_status,
                })
            missing_cnt = max(0, len(req_skills) - matched_cnt) if user is not None else len(req_skills)
            hiring_rounds = d.get("hiring_rounds", [])
            tech_keywords = ("tech", "code", "coding", "oa", "online assessment", "dsa", "system", "design", "architecture", "programming", "nqt", "aptitude", "output")
            hiring_process = d.get("hiring_process") or [
                {
                    "round_number": idx + 1,
                    "title": r_title,
                    "stage_type": "Technical" if any(k in r_title.lower() for k in tech_keywords) else "Behavioral / HR",
                    "description": f"Evaluation stage focusing on {r_title} calibrated for {d['name']}.",
                }
                for idx, r_title in enumerate(hiring_rounds)
            ]
            results.append({
                "id": str(d.get("_id", d["slug"])),
                "slug": d["slug"],
                "name": d["name"],
                "tier": d.get("tier", "Tier 1"),
                "industry": d.get("industry", "Technology"),
                "location": d.get("location", "Bangalore"),
                "ctc_range": d.get("ctc_range", "15 - 30 LPA"),
                "website": d.get("website", f"https://www.{d['slug'].replace('-', '')}.com/careers"),
                "description": d.get("description", ""),
                "culture_summary": d.get("culture_summary", f"{d['name']} emphasizes strong engineering fundamentals, ownership, and collaborative problem-solving."),
                "required_skills": req_skills,
                "roles_offered": d.get("roles_offered", ["Software Development Engineer", "Full Stack Developer"]),
                "skill_count": len(req_skills),
                "matched_skills_count": matched_cnt,
                "missing_skills_count": missing_cnt,
                "hiring_rounds": hiring_rounds,
                "hiring_process": hiring_process,
                "match_percentage": self._compute_match(d, student_skills) if user is not None else None,
                "is_targeted": d["name"].lower() in targeted,
            })
        return results

    async def get_filters(self) -> Dict[str, List[str]]:
        db = get_database()
        if db is not None:
            await self._ensure_seed()
            docs = await db.companies.find({}).to_list(100)
        else:
            docs = DEFAULT_COMPANIES
        industries = sorted({d.get("industry", "Technology") for d in docs})
        tiers = sorted({d.get("tier", "Tier 1") for d in docs})
        return {"industries": industries, "tiers": tiers}

    async def get_company_detail(self, slug_or_id: str, user: Optional[UserResponse] = None) -> Dict[str, Any]:
        companies = await self.list_companies(user=user)
        for c in companies:
            if c["slug"] == slug_or_id or c["id"] == slug_or_id or c["name"].lower() == slug_or_id.lower():
                return c
        raise HTTPException(status_code=404, detail="Company not found.")

    async def toggle_target_company(self, user: UserResponse, company_name: str) -> Dict[str, Any]:
        db = get_database()
        prof = await profile_service.get_or_create_profile(user)
        if db is None:
            raise HTTPException(status_code=503, detail="Database unavailable")

        targets = list(prof.target_companies)
        existing_idx = next((i for i, t in enumerate(targets) if t.lower() == company_name.lower()), None)
        if existing_idx is not None:
            targets.pop(existing_idx)
            is_targeted = False
        else:
            targets.append(company_name)
            is_targeted = True

        await db.profiles.update_one(
            {"user_id": user.id},
            {"$set": {"target_companies": targets, "updated_at": datetime.now(timezone.utc)}}
        )
        return {"company": company_name, "is_targeted": is_targeted, "target_companies": targets}


company_service = CompanyService()
