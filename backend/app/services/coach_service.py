import re
import uuid
import logging
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple
import httpx
from bson import ObjectId

from app.core.config import settings
from app.db.mongodb import get_database
from app.schemas.auth import UserResponse
from app.services.dashboard_service import dashboard_service
from app.services.company_service import DEFAULT_COMPANIES
from app.services.profile_service import profile_service
from app.schemas.coach import (
    ChatMessageSchema,
    CandidateContextSnapshot,
    CoachConversationResponse,
)

logger = logging.getLogger(__name__)


class CoachService:
    async def get_candidate_context(self, user: UserResponse) -> CandidateContextSnapshot:
        db = get_database()
        target_roles: List[str] = []
        target_companies: List[str] = []
        verified_skills: List[str] = []
        self_reported_skills: List[Dict[str, Any]] = []
        academic_info: Optional[Dict[str, Any]] = None
        assessment_summary: List[Dict[str, Any]] = []
        roadmap_progress: Optional[Dict[str, Any]] = None
        latest_resume: Optional[Dict[str, Any]] = None
        company_benchmarks: List[Dict[str, Any]] = []
        missing_critical_skills: List[str] = []
        streak_count = user.streak_count or 0

        if db is None:
            return CandidateContextSnapshot(
                full_name=user.full_name,
                target_roles=target_roles,
                target_companies=target_companies,
                readiness_score=0,
                readiness_tier="Not Evaluated",
                verified_skills=verified_skills,
                missing_critical_skills=missing_critical_skills,
                streak_count=streak_count,
            )

        try:
            oid = ObjectId(user.id)
        except Exception:
            oid = user.id

        # 1. Single query per collection (no duplicate queries)
        user_doc = await db.users.find_one({"_id": oid}, {"streak_count": 1}) or {}
        streak_count = user_doc.get("streak_count", streak_count)

        profile_doc = await db.profiles.find_one({"user_id": user.id})
        attempts_docs = await db.assessment_attempts.find({"user_id": user.id}).sort("created_at", -1).to_list(20)
        roadmap_doc = await db.roadmaps.find_one({"user_id": user.id})
        resume_doc = await db.resume_analyses.find_one({"user_id": user.id}, sort=[("created_at", -1)])

        # 2. Extract profile, verified vs self-reported skills, and academic info (never invent missing fields)
        completeness = 20
        if profile_doc:
            completeness = profile_service._compute_completeness(profile_doc)
            goals = profile_doc.get("career_goals") or {}
            if goals.get("target_roles"):
                target_roles = [r for r in goals["target_roles"] if r]
            if profile_doc.get("target_companies"):
                target_companies = [c for c in profile_doc["target_companies"] if c]

            acad = profile_doc.get("academic") or {}
            filtered_acad = {k: v for k, v in acad.items() if v not in (None, "")}
            if filtered_acad:
                academic_info = filtered_acad

            for s in profile_doc.get("skills") or []:
                name = s.get("name")
                if not name:
                    continue
                if s.get("is_verified"):
                    verified_skills.append(name)
                else:
                    self_reported_skills.append({
                        "name": name,
                        "proficiency": s.get("proficiency", "intermediate"),
                        "category": s.get("category", "General"),
                    })

        # 3. Extract assessment history (actual attempts only)
        best_by_slug: Dict[str, Dict[str, Any]] = {}
        for att in attempts_docs:
            slug = att.get("slug", "")
            score = int(att.get("score_percentage", 0))
            if slug not in best_by_slug or score > best_by_slug[slug]["score_percentage"]:
                best_by_slug[slug] = {
                    "slug": slug,
                    "title": att.get("title", slug),
                    "skill_name": att.get("skill_name", ""),
                    "score_percentage": score,
                    "passed": bool(att.get("passed", False)),
                }
        assessment_summary = list(best_by_slug.values())

        # 4. Extract roadmap progress if a roadmap exists
        roadmap_pct = 0
        if roadmap_doc:
            total_items = 0
            completed_items = 0
            next_topics: List[str] = []
            for p in roadmap_doc.get("phases") or []:
                for item in p.get("items") or []:
                    total_items += 1
                    if item.get("status") == "completed":
                        completed_items += 1
                    elif len(next_topics) < 4 and item.get("title"):
                        next_topics.append(item["title"])
            roadmap_pct = int((completed_items / total_items) * 100) if total_items else 0
            roadmap_progress = {
                "completed_items": completed_items,
                "total_items": total_items,
                "progress_percentage": roadmap_pct,
                "next_pending_topics": next_topics,
            }

        # 5. Extract latest resume analysis if one exists
        resume_score = 0
        if resume_doc:
            resume_score = int(resume_doc.get("overall_score", 0))
            latest_resume = {
                "file_name": resume_doc.get("file_name", "Resume"),
                "overall_score": resume_score,
                "tier": resume_doc.get("tier", "Evaluated"),
                "missing_critical_keywords": resume_doc.get("missing_critical_keywords") or [],
            }

        # 6. Company benchmarks & skill gaps from companies collection (single query)
        student_skill_set = {s.lower() for s in verified_skills} | {s["name"].lower() for s in self_reported_skills}
        if target_companies:
            company_docs = await db.companies.find({}).to_list(100)
            if not company_docs:
                company_docs = DEFAULT_COMPANIES
            comp_by_name = {c["name"].lower(): c for c in company_docs if c.get("name")}

            seen_missing = set()
            for comp_name in target_companies:
                c_doc = comp_by_name.get(comp_name.lower())
                if c_doc:
                    req_skills = c_doc.get("required_skills") or []
                    missing_for_comp = [
                        r["name"] for r in req_skills
                        if r.get("name") and r["name"].lower() not in student_skill_set
                    ]
                    for m in missing_for_comp:
                        if m not in seen_missing and len(missing_critical_skills) < 5:
                            seen_missing.add(m)
                            missing_critical_skills.append(m)
                    company_benchmarks.append({
                        "name": c_doc["name"],
                        "tier": c_doc.get("tier", "Unknown"),
                        "data_available": True,
                        "required_skills": [r.get("name") for r in req_skills if r.get("name")],
                        "missing_skills": missing_for_comp,
                        "hiring_rounds": c_doc.get("hiring_rounds") or [],
                    })
                else:
                    company_benchmarks.append({
                        "name": comp_name,
                        "tier": "Unknown",
                        "data_available": False,
                        "required_skills": [],
                        "missing_skills": [],
                        "hiring_rounds": [],
                    })

        # 7. Compute readiness score transparently from actual records (0 / Not Evaluated if no profile & no activity)
        if not profile_doc and not attempts_docs and not roadmap_doc and not resume_doc:
            readiness_score = 0
            readiness_tier = "Not Evaluated"
        else:
            acad_score = completeness
            if academic_info and academic_info.get("cgpa") is not None and float(academic_info["cgpa"]) >= 8.0:
                acad_score = min(100, acad_score + 10)
            verified_score = min(100, len(verified_skills) * 25) if verified_skills else 0
            r_score = roadmap_pct if roadmap_doc else 0
            res_score = resume_score if resume_doc else 0
            streak_score = min(100, streak_count * 15) if streak_count else 0

            readiness_score = int(
                acad_score * 0.20
                + verified_score * 0.30
                + r_score * 0.20
                + res_score * 0.15
                + streak_score * 0.15
            )
            readiness_tier = (
                "Offer Ready" if readiness_score >= 85
                else "Strong Contender" if readiness_score >= 70
                else "Emerging Contender" if readiness_score >= 40
                else "Foundation Stage"
            )

        return CandidateContextSnapshot(
            full_name=user.full_name,
            target_roles=target_roles,
            target_companies=target_companies,
            readiness_score=readiness_score,
            readiness_tier=readiness_tier,
            verified_skills=verified_skills,
            missing_critical_skills=missing_critical_skills,
            streak_count=streak_count,
            self_reported_skills=self_reported_skills,
            academic_info=academic_info,
            assessment_summary=assessment_summary,
            roadmap_progress=roadmap_progress,
            latest_resume=latest_resume,
            company_benchmarks=company_benchmarks,
        )

    async def get_or_create_conversation(self, user: UserResponse) -> CoachConversationResponse:
        db = get_database()
        now = datetime.now(timezone.utc)
        context = await self.get_candidate_context(user)

        if db is None:
            conv_id = str(uuid.uuid4())
            welcome_msg = self._build_welcome_message(context)
            return CoachConversationResponse(
                conversation_id=conv_id,
                user_id=user.id,
                messages=[welcome_msg],
                candidate_context=context,
            )

        doc = await db.coach_sessions.find_one({"user_id": user.id})
        if not doc:
            conv_id = str(ObjectId())
            welcome_msg = self._build_welcome_message(context)
            doc_to_insert = {
                "_id": ObjectId(conv_id),
                "user_id": user.id,
                "messages": [welcome_msg.model_dump()],
                "created_at": now,
                "updated_at": now,
            }
            await db.coach_sessions.insert_one(doc_to_insert)
            return CoachConversationResponse(
                conversation_id=conv_id,
                user_id=user.id,
                messages=[welcome_msg],
                candidate_context=context,
            )

        messages = [
            ChatMessageSchema(
                id=m.get("id", str(uuid.uuid4())),
                sender=m.get("sender", "coach"),
                content=m.get("content", ""),
                timestamp=m.get("timestamp", now),
                response_source=m.get("response_source"),
            )
            for m in doc.get("messages", [])
        ]

        return CoachConversationResponse(
            conversation_id=str(doc["_id"]),
            user_id=user.id,
            messages=messages,
            candidate_context=context,
        )

    async def send_message(
        self,
        user: UserResponse,
        user_message_text: str,
        context_mode: str = "general",
    ) -> CoachConversationResponse:
        db = get_database()
        now = datetime.now(timezone.utc)
        context = await self.get_candidate_context(user)

        user_msg = ChatMessageSchema(
            id=str(uuid.uuid4()),
            sender="user",
            content=user_message_text,
            timestamp=now,
        )

        recent_history: List[ChatMessageSchema] = []
        if db is not None:
            conv = await db.coach_sessions.find_one({"user_id": user.id})
            if conv and conv.get("messages"):
                recent_history = [
                    ChatMessageSchema(
                        id=m.get("id", str(uuid.uuid4())),
                        sender=m.get("sender", "coach"),
                        content=m.get("content", ""),
                        timestamp=m.get("timestamp", now),
                        response_source=m.get("response_source"),
                    )
                    for m in conv.get("messages", [])[-12:]
                ]

        coach_response_text, response_source = await self._generate_coach_response(
            prompt=user_message_text,
            context=context,
            mode=context_mode,
            conversation_history=recent_history,
        )

        coach_msg = ChatMessageSchema(
            id=str(uuid.uuid4()),
            sender="coach",
            content=coach_response_text,
            timestamp=datetime.now(timezone.utc),
            response_source=response_source,
        )

        if db is not None:
            conv = await db.coach_sessions.find_one({"user_id": user.id})
            if not conv:
                conv_id = ObjectId()
                await db.coach_sessions.insert_one({
                    "_id": conv_id,
                    "user_id": user.id,
                    "messages": [user_msg.model_dump(), coach_msg.model_dump()],
                    "created_at": now,
                    "updated_at": now,
                })
                conversation_id = str(conv_id)
            else:
                conversation_id = str(conv["_id"])
                await db.coach_sessions.update_one(
                    {"_id": conv["_id"]},
                    {
                        "$push": {
                            "messages": {
                                "$each": [user_msg.model_dump(), coach_msg.model_dump()]
                            }
                        },
                        "$set": {"updated_at": now},
                    },
                )

            await dashboard_service.log_activity(
                user_id=user.id,
                activity_type="coach_consultation",
                title="Consulted AI Placement Coach",
                description=f"Asked: '{user_message_text[:40]}...'",
                metadata={"mode": context_mode},
            )

            updated_conv = await db.coach_sessions.find_one({"_id": ObjectId(conversation_id)})
            all_msgs = [
                ChatMessageSchema(
                    id=m.get("id", str(uuid.uuid4())),
                    sender=m.get("sender", "coach"),
                    content=m.get("content", ""),
                    timestamp=m.get("timestamp", now),
                    response_source=m.get("response_source"),
                )
                for m in updated_conv.get("messages", [])
            ]
            return CoachConversationResponse(
                conversation_id=conversation_id,
                user_id=user.id,
                messages=all_msgs,
                candidate_context=context,
            )
        else:
            return CoachConversationResponse(
                conversation_id=str(uuid.uuid4()),
                user_id=user.id,
                messages=[user_msg, coach_msg],
                candidate_context=context,
            )

    async def clear_conversation(self, user: UserResponse) -> CoachConversationResponse:
        db = get_database()
        context = await self.get_candidate_context(user)
        welcome_msg = self._build_welcome_message(context)
        now = datetime.now(timezone.utc)

        if db is not None:
            await db.coach_sessions.delete_one({"user_id": user.id})
            conv_id = ObjectId()
            await db.coach_sessions.insert_one({
                "_id": conv_id,
                "user_id": user.id,
                "messages": [welcome_msg.model_dump()],
                "created_at": now,
                "updated_at": now,
            })
            return CoachConversationResponse(
                conversation_id=str(conv_id),
                user_id=user.id,
                messages=[welcome_msg],
                candidate_context=context,
            )
        else:
            return CoachConversationResponse(
                conversation_id=str(uuid.uuid4()),
                user_id=user.id,
                messages=[welcome_msg],
                candidate_context=context,
            )

    def _build_welcome_message(self, context: CandidateContextSnapshot) -> ChatMessageSchema:
        roles_str = ", ".join(context.target_roles) if context.target_roles else "Not specified yet"
        companies_str = ", ".join(context.target_companies) if context.target_companies else "Not specified yet"
        verified_str = (
            f"{len(context.verified_skills)} verified ({', '.join(context.verified_skills)})"
            if context.verified_skills
            else "none verified via assessments yet"
        )

        text = (
            f"👋 Hello **{context.full_name}**! I'm your **CareerPilot AI Coach**.\n\n"
            f"Here is what I currently see on your profile:\n"
            f"- **Target Roles**: {roles_str}\n"
            f"- **Target Companies**: {companies_str}\n"
            f"- **Placement Readiness**: **{context.readiness_score}%** ({context.readiness_tier})\n"
            f"- **Verified Skills**: {verified_str}\n\n"
            f"How would you like to prepare today? You can ask me **what to study next**, "
            f"**company-specific prep**, **resume advice**, or a **practice question**!"
        )
        return ChatMessageSchema(
            id=str(uuid.uuid4()),
            sender="coach",
            content=text,
            timestamp=datetime.now(timezone.utc),
            response_source="fallback",
        )

    def _build_system_prompt(self, context: CandidateContextSnapshot, mode: str) -> str:
        roles_str = ", ".join(context.target_roles) if context.target_roles else "Not specified"
        companies_str = ", ".join(context.target_companies) if context.target_companies else "Not specified"
        verified_str = ", ".join(context.verified_skills) if context.verified_skills else "None (no assessments passed yet)"
        self_rep_str = (
            ", ".join(f"{s['name']} ({s.get('proficiency', 'intermediate')})" for s in context.self_reported_skills)
            if context.self_reported_skills
            else "None listed"
        )
        missing_str = ", ".join(context.missing_critical_skills) if context.missing_critical_skills else "None identified"
        acad_str = (
            ", ".join(f"{k}: {v}" for k, v in context.academic_info.items())
            if context.academic_info
            else "Not provided"
        )
        assess_str = (
            "; ".join(
                f"{a['title']}: {a['score_percentage']}% ({'Passed' if a['passed'] else 'Not Passed'})"
                for a in context.assessment_summary
            )
            if context.assessment_summary
            else "No assessments attempted yet"
        )
        if context.roadmap_progress:
            rp = context.roadmap_progress
            next_topics = ", ".join(rp.get("next_pending_topics") or []) or "All current topics completed"
            roadmap_str = (
                f"{rp['completed_items']}/{rp['total_items']} completed ({rp['progress_percentage']}%). "
                f"Next pending topics: {next_topics}"
            )
        else:
            roadmap_str = "No roadmap started yet"

        if context.latest_resume:
            lr = context.latest_resume
            kw = ", ".join(lr.get("missing_critical_keywords") or []) or "None"
            resume_str = f"{lr['file_name']} — ATS Score: {lr['overall_score']}% ({lr['tier']}); Missing keywords: {kw}"
        else:
            resume_str = "No resume analyzed yet"

        if context.company_benchmarks:
            bench_lines = []
            for cb in context.company_benchmarks:
                if cb.get("data_available"):
                    req = ", ".join(cb.get("required_skills") or []) or "None listed"
                    miss = ", ".join(cb.get("missing_skills") or []) or "None"
                    rounds = " -> ".join(cb.get("hiring_rounds") or []) or "Not listed"
                    bench_lines.append(
                        f"  * {cb['name']} ({cb.get('tier', 'Unknown')} - VERIFIED DB RECORD): "
                        f"Required Skills: [{req}]; Missing for Student: [{miss}]; Hiring Rounds: [{rounds}]"
                    )
                else:
                    bench_lines.append(
                        f"  * {cb['name']} (NO VERIFIED DB RECORD): Company-specific hiring data is unavailable in our database."
                    )
            company_bench_str = "\n".join(bench_lines)
        else:
            company_bench_str = "  * None"

        return (
            "You are CareerPilot AI Coach, an encouraging, practical, beginner-friendly campus placement mentor.\n\n"
            "=== VERIFIED STUDENT CONTEXT (DO NOT INVENT ANYTHING BEYOND THIS) ===\n"
            f"- Full Name: {context.full_name}\n"
            f"- Academic Info: {acad_str}\n"
            f"- Target Roles: {roles_str}\n"
            f"- Target Companies: {companies_str}\n"
            f"- Placement Readiness: {context.readiness_score}% ({context.readiness_tier})\n"
            f"- Daily Streak: {context.streak_count} days\n"
            f"- Assessment-Verified Skills (ONLY these are verified): {verified_str}\n"
            f"- Self-Reported Skills (NOT yet verified by assessments): {self_rep_str}\n"
            f"- Missing Critical Skills: {missing_str}\n"
            f"- Assessment History: {assess_str}\n"
            f"- Roadmap Progress: {roadmap_str}\n"
            f"- Latest Resume Analysis: {resume_str}\n"
            f"- Company Benchmarks:\n{company_bench_str}\n"
            f"- Active Coaching Mode: {mode}\n\n"
            "=== STRICT COACHING RULES ===\n"
            "1. NEVER invent student data, grades, assessment scores, or claim a self-reported skill is verified.\n"
            "2. Distinguish verified company data (marked VERIFIED DB RECORD) from general industry advice. "
            "If a company has NO VERIFIED DB RECORD, state that company-specific data is unavailable and do NOT fabricate its rounds or interview questions.\n"
            "3. Understand follow-up questions using the conversation history (e.g., 'explain step 2', 'what about Amazon?').\n"
            "4. Keep explanations clear, beginner-friendly, and structured with Markdown (headings, bold, lists, code blocks). "
            "Explain WHY each recommendation matters, adapt difficulty to the student's level, and ask a clarifying question when helpful."
        )

    async def _generate_coach_response(
        self,
        prompt: str,
        context: CandidateContextSnapshot,
        mode: str,
        conversation_history: Optional[List[ChatMessageSchema]] = None,
    ) -> Tuple[str, str]:
        if settings.GEMINI_API_KEY and settings.GEMINI_API_KEY.strip():
            gemini_reply, error_notice = await self._call_gemini_api(prompt, context, mode, conversation_history)
            if gemini_reply and len(gemini_reply.strip()) > 0:
                return gemini_reply, "gemini"

            fallback_text = self._fallback_heuristic_response(prompt, context, mode, conversation_history)
            if error_notice:
                fallback_text = f"> **Note:** {error_notice} Showing built-in coach guidance instead.\n\n{fallback_text}"
            return fallback_text, "fallback"

        return self._fallback_heuristic_response(prompt, context, mode, conversation_history), "fallback"

    async def _call_gemini_api(
        self,
        prompt: str,
        context: CandidateContextSnapshot,
        mode: str,
        conversation_history: Optional[List[ChatMessageSchema]],
    ) -> Tuple[Optional[str], Optional[str]]:
        system_prompt = self._build_system_prompt(context, mode)

        contents = []
        if conversation_history:
            for m in conversation_history[-12:]:
                gemini_role = "model" if m.sender == "coach" else "user"
                contents.append({"role": gemini_role, "parts": [{"text": m.content}]})

        contents.append({"role": "user", "parts": [{"text": prompt}]})

        url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.GEMINI_MODEL}:generateContent"
        headers = {
            "Content-Type": "application/json",
            "x-goog-api-key": settings.GEMINI_API_KEY.strip(),
        }
        payload = {
            "system_instruction": {"parts": [{"text": system_prompt}]},
            "contents": contents,
            "generationConfig": {"temperature": 0.65, "maxOutputTokens": 1000},
        }

        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                resp = await client.post(url, headers=headers, json=payload)

            if resp.status_code == 200:
                data = resp.json()
                candidates = data.get("candidates", [])
                if candidates:
                    parts = candidates[0].get("content", {}).get("parts", [])
                    if parts and "text" in parts[0]:
                        return parts[0]["text"], None
                return None, "AI service returned an empty response."

            if resp.status_code in (401, 403):
                logger.warning("Gemini API authentication failed (status %s).", resp.status_code)
                return None, "AI service authentication failed."
            if resp.status_code == 429:
                logger.warning("Gemini API rate limit or quota exceeded (status 429).")
                return None, "AI service rate limit or quota reached."

            logger.warning("Gemini API returned unexpected status %s.", resp.status_code)
            return None, "AI service is temporarily unavailable."
        except httpx.TimeoutException:
            logger.warning("Gemini API request timed out.")
            return None, "AI service timed out."
        except httpx.RequestError:
            logger.warning("Network error while contacting Gemini API.")
            return None, "Network error contacting AI service."
        except Exception:
            logger.warning("Unexpected error in Gemini API integration.")
            return None, "AI service encountered an unexpected error."

    def _fallback_heuristic_response(
        self,
        prompt: str,
        context: CandidateContextSnapshot,
        mode: str,
        conversation_history: Optional[List[ChatMessageSchema]] = None,
    ) -> str:
        p_clean = prompt.strip().lower()
        words = set(re.findall(r"\b\w+\b", p_clean))
        company = context.target_companies[0] if context.target_companies else None
        role = context.target_roles[0] if context.target_roles else "Software Engineer"
        first_name = context.full_name.split()[0] if context.full_name else "there"

        last_coach_msg = ""
        if conversation_history:
            for m in reversed(conversation_history):
                if m.sender == "coach":
                    last_coach_msg = m.content or ""
                    break

        # 1. Follow-up: "explain the second step" / "step 2" / "explain #1"
        step_match = re.search(r"(?:step|point|number|item)\s*(\d+)|(first|second|third|fourth)\s*(?:step|point|one|item)?", p_clean)
        if step_match and last_coach_msg:
            word_to_num = {"first": 1, "second": 2, "third": 3, "fourth": 4}
            step_num = int(step_match.group(1)) if step_match.group(1) else word_to_num.get(step_match.group(2), 1)
            numbered = re.findall(r"^\s*\d+\.\s+(.+)$", last_coach_msg, flags=re.MULTILINE)
            if 1 <= step_num <= len(numbered):
                chosen = numbered[step_num - 1].strip()
                return (
                    f"### Deep Dive on Step {step_num}\n\n"
                    f"Earlier we noted: **{chosen}**\n\n"
                    f"**Why this matters:** Focusing on one concrete step at a time builds real mastery without overwhelm.\n\n"
                    f"**How to execute this today:**\n"
                    f"- Spend 30–45 minutes on a focused example or small exercise related to this step.\n"
                    f"- Write down what confused you so we can review it together.\n"
                    f"- Once comfortable, test yourself in the **Assessment Center** or mark the topic complete on your **Roadmap**.\n\n"
                    f"Would you like a beginner-friendly example or a practice problem for this step?"
                )

        # 2. Follow-up / Question: "what about <company>?" or company-specific query
        mentioned_company = None
        for cb in context.company_benchmarks:
            if cb["name"].lower() in p_clean:
                mentioned_company = cb
                break
        if not mentioned_company:
            for dc in DEFAULT_COMPANIES:
                if dc["name"].lower() in p_clean:
                    student_set = {s.lower() for s in context.verified_skills} | {s["name"].lower() for s in context.self_reported_skills}
                    req = [r["name"] for r in dc.get("required_skills", []) if r.get("name")]
                    mentioned_company = {
                        "name": dc["name"],
                        "tier": dc.get("tier", "Tier 1"),
                        "data_available": True,
                        "required_skills": req,
                        "missing_skills": [r for r in req if r.lower() not in student_set],
                        "hiring_rounds": dc.get("hiring_rounds", []),
                    }
                    break

        if mentioned_company or ("what about" in p_clean and any(w in p_clean for w in ["company", "companies"])):
            if mentioned_company and mentioned_company.get("data_available"):
                req_str = ", ".join(mentioned_company["required_skills"]) or "None listed"
                miss_str = ", ".join(mentioned_company["missing_skills"]) or "None — you already list all required skills!"
                rounds_str = "\n".join(f"{idx+1}. {r}" for idx, r in enumerate(mentioned_company["hiring_rounds"]))
                return (
                    f"### 🏢 Company Preparation: {mentioned_company['name']} ({mentioned_company['tier']})\n\n"
                    f"**Verified Database Information for {mentioned_company['name']}:**\n"
                    f"- **Required Skills**: {req_str}\n"
                    f"- **Your Missing Skills**: {miss_str}\n\n"
                    f"**Documented Hiring Stages:**\n{rounds_str}\n\n"
                    f"**General Industry Advice:**\n"
                    f"- Focus first on your missing skills above and verify your core CS skills in the **Assessment Center** (currently {len(context.verified_skills)} verified).\n"
                    f"- Practice explaining your thought process clearly while solving medium-level problems.\n\n"
                    f"Would you like a study plan for **{mentioned_company['name']}**'s missing skills?"
                )
            elif mentioned_company:
                return (
                    f"### 🏢 Company Preparation: {mentioned_company['name']}\n\n"
                    f"**Database Limitation:** Detailed hiring rounds and required skill benchmarks for **{mentioned_company['name']}** are not currently available in our verified company database, so I will not fabricate its interview process.\n\n"
                    f"**General Industry Guidance (Based on Your Profile):**\n"
                    f"- Keep strengthening core Data Structures, Algorithms, SQL, and clean project explanations.\n"
                    f"- Your current readiness is **{context.readiness_score}% ({context.readiness_tier})**.\n\n"
                    f"Which role or topic are you preparing for at **{mentioned_company['name']}**?"
                )

        # 3. Greetings
        greeting_words = {"hi", "hello", "hey", "hola", "howdy", "sup", "yo"}
        is_greeting = bool(words & greeting_words) or any(
            p_clean.startswith(prefix) for prefix in ["good morning", "good afternoon", "good evening", "hi ", "hello "]
        )
        if is_greeting and len(words) <= 5:
            target_line = f" for **{company}**" if company else ""
            return (
                f"👋 **Hello {first_name}!** Great to see you.\n\n"
                f"Here is your current snapshot{target_line}:\n"
                f"- **Placement Readiness**: **{context.readiness_score}%** ({context.readiness_tier})\n"
                f"- **Verified Skills**: {len(context.verified_skills)} | **Self-Reported Skills**: {len(context.self_reported_skills)}\n"
                f"- **Daily Streak**: **{context.streak_count} days**\n\n"
                f"What would you like to work on? You can ask **\"What should I study next?\"**, ask about a **target company**, or review your **resume**."
            )

        if words & {"thanks", "thank", "thankyou", "thx", "appreciate"}:
            return (
                f"You're welcome, **{first_name}**! Keep up the steady progress. "
                f"Let me know whenever you want to tackle your next topic or question."
            )

        # 3b. Direct query about current skills ("what skills i have rn", "my skills", etc.)
        if any(phrase in p_clean for phrase in ["my skills", "skills i have", "what skills", "which skills", "current skills", "have rn", "skill list"]):
            verified_str = (
                "\n".join(f"- **{s}** (Assessment-Verified)" for s in context.verified_skills)
                if context.verified_skills
                else "- *None yet* — pass a test in the **Assessment Center** to verify skills."
            )
            self_rep_str = (
                "\n".join(
                    f"- **{s['name']}** — *{s.get('proficiency', 'intermediate')}* (Self-Reported)"
                    for s in context.self_reported_skills
                )
                if context.self_reported_skills
                else "- *None listed yet* — add skills on your **Profile** page."
            )
            missing_str = (
                ", ".join(context.missing_critical_skills)
                if context.missing_critical_skills
                else "None flagged for your current targets"
            )
            return (
                f"### 🧠 Your Current Skills ({first_name})\n\n"
                f"**Assessment-Verified Skills ({len(context.verified_skills)}):**\n"
                f"{verified_str}\n\n"
                f"**Self-Reported Skills ({len(context.self_reported_skills)}):**\n"
                f"{self_rep_str}\n\n"
                f"**Missing Critical Skills for Your Targets:** {missing_str}\n\n"
                f"Would you like a study plan for any missing skill, or help preparing for an assessment?"
            )

        # 4. "What should I study next?" / Skill gap / Roadmap
        if any(phrase in p_clean for phrase in ["study next", "what next", "roadmap", "skill gap", "gap", "study"]) or mode == "skill_gap":
            next_topics = (context.roadmap_progress or {}).get("next_pending_topics") or []
            missing = context.missing_critical_skills or []
            unverified_names = [s["name"] for s in context.self_reported_skills]

            lines = [f"### 🛠️ Personalized Next Study Steps for {first_name}\n"]
            step_idx = 1
            if missing:
                lines.append(f"{step_idx}. **Close Your Top Skill Gap: {missing[0]}** — Required by your target companies and not yet on your profile.")
                step_idx += 1
            if next_topics:
                lines.append(f"{step_idx}. **Complete Your Next Roadmap Topic: {next_topics[0]}** — Keeps your curriculum momentum moving forward.")
                step_idx += 1
            if unverified_names:
                lines.append(f"{step_idx}. **Verify Self-Reported Skills ({', '.join(unverified_names[:2])})** — Currently self-reported only; passing a diagnostic test in the **Assessment Center** proves proficiency.")
                step_idx += 1
            if step_idx == 1:
                lines.append("1. **Add Target Companies & Skills in Your Profile** — This lets me tailor your study plan to your exact goals.")
                lines.append("2. **Start a Core CS Assessment** — Verify Data Structures & Algorithms or SQL in the **Assessment Center**.")

            lines.append("\n**Why this matters:** Focusing on verified gaps and active roadmap topics raises your Placement Readiness faster than random studying.")
            lines.append("\nWould you like me to break down Step 1 into a beginner-friendly practice plan?")
            return "\n".join(lines)

        # 5. Readiness / Score boost
        if any(w in p_clean for w in ["readiness", "score", "improve", "boost"]):
            resume_note = (
                f"Your latest resume scored **{context.latest_resume['overall_score']}%**."
                if context.latest_resume
                else "You haven't analyzed a resume yet."
            )
            assess_note = (
                f"You have completed **{len(context.assessment_summary)}** assessment(s) and verified **{len(context.verified_skills)}** skill(s)."
                if context.assessment_summary
                else "You haven't taken any assessments yet, so 0 skills are assessment-verified."
            )
            return (
                f"### 📈 Readiness Breakdown ({context.readiness_score}% — {context.readiness_tier})\n\n"
                f"- **Assessments**: {assess_note}\n"
                f"- **Resume**: {resume_note}\n"
                f"- **Streak**: {context.streak_count} day(s)\n\n"
                f"**Concrete Ways to Improve:**\n"
                f"1. Pass diagnostic tests in the **Assessment Center** to convert self-reported skills into verified skills.\n"
                f"2. Complete pending modules in your **Placement Roadmap**.\n"
                f"3. Upload your resume to the **AI Resume Analyzer** if your ATS score is below 80%.\n\n"
                f"Which of these would you like to tackle first?"
            )

        # 6. Mock interview / Practice
        if "mock" in p_clean or "interview" in p_clean or mode == "mock_interview":
            topic = context.missing_critical_skills[0] if context.missing_critical_skills else "Arrays & Hashing"
            comp_label = company or "general software engineering interviews"
            if "Two Sum" in last_coach_msg:
                return (
                    f"### 🎯 Follow-Up Practice Problem ({role})\n\n"
                    f"Let's try a different beginner-friendly problem focused on **{topic}** / **Sliding Window**:\n\n"
                    f"> **Problem:** Given a string `s`, find the length of the longest substring without repeating characters.\n\n"
                    f"**Example:** `\"abcabcbb\"` -> `3` (`\"abc\"`)\n\n"
                    f"How would you track characters seen so far in **O(n)** time? Share your idea and we'll walk through it!"
                )
            return (
                f"### 🎯 Practice Interview Question ({comp_label})\n\n"
                f"Since your readiness is **{context.readiness_score}%**, let's start with a clear, high-value coding problem:\n\n"
                f"> **Problem (Two Sum):** Given an array of integers `nums` and an integer `target`, return the indices of the two numbers that add up to `target`.\n\n"
                f"**Example:**\n"
                f"```text\nnums = [2, 7, 11, 15], target = 9 -> Output: [0, 1]\n```\n\n"
                f"1. What is the brute-force approach and its time complexity?\n"
                f"2. How can a Hash Map reduce it to **O(n)**?\n\n"
                f"Type your approach below and I'll give feedback!"
            )

        # 7. Resume
        if any(w in p_clean for w in ["resume", "cv", "ats"]) or mode == "resume_review":
            if context.latest_resume:
                lr = context.latest_resume
                kw = ", ".join(lr.get("missing_critical_keywords") or []) or "none flagged"
                return (
                    f"### 📄 Your Resume Status ({lr['file_name']})\n\n"
                    f"- **Latest ATS Score**: **{lr['overall_score']}%** ({lr['tier']})\n"
                    f"- **Missing Keywords**: {kw}\n\n"
                    f"**Next Step:** Rewrite 1–2 project bullets using the **Action + Metric + Result** format (e.g., *'Reduced API latency by 35% using Redis caching'*), then re-run the **AI Resume Analyzer**."
                )
            return (
                "### 📄 Resume Preparation Guidance\n\n"
                "I don't see a resume analysis in your records yet. "
                "Upload your PDF or TXT resume in the **AI Resume Analyzer** to get your actual ATS score and missing keywords, then come back and we can refine your bullet points together!"
            )

        # 8. General fallback with clarifying question
        return (
            f"### 💡 CareerPilot Coach ({role})\n\n"
            f"I received your question: *\"{prompt}\"*\n\n"
            f"Based on your current profile (**{context.readiness_score}%** readiness, **{len(context.verified_skills)}** verified skills), "
            f"I can give you the most helpful guidance if I know what you'd like to focus on:\n"
            f"1. **Concept Explanation** (e.g., explain Trees, SQL Joins, or System Design in simple terms)\n"
            f"2. **Next Study Steps** based on your roadmap and skill gaps\n"
            f"3. **Practice Question** matched to your current level\n\n"
            f"Which of those would help you most right now?"
        )


coach_service = CoachService()
