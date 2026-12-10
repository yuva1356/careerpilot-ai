import io
import json
import logging
import re
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any, Tuple
import httpx
from bson import ObjectId
from fastapi import HTTPException, status, UploadFile
import pypdf

from app.core.config import settings
from app.db.mongodb import get_database
from app.schemas.auth import UserResponse
from app.services.dashboard_service import dashboard_service
from app.schemas.resume import (
    ResumeAnalysisResponse,
    ATSMetric,
    BulletImprovement,
)

logger = logging.getLogger(__name__)

COMMON_TECH_KEYWORDS = [
    "Python", "Java", "C++", "C#", "JavaScript", "TypeScript", "React", "Node.js", "Express",
    "FastAPI", "Django", "Spring Boot", "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis",
    "Docker", "Kubernetes", "AWS", "GCP", "Azure", "Git", "GitHub", "CI/CD", "Linux",
    "REST API", "GraphQL", "Data Structures", "Algorithms", "System Design", "Microservices",
    "OOP", "HTML5", "CSS3", "Tailwind CSS", "Redux", "Kafka", "Elasticsearch", "Machine Learning"
]

STRONG_ACTION_VERBS = {
    "accelerated", "achieved", "architected", "automated", "built", "centralized",
    "consolidated", "delivered", "deployed", "designed", "developed", "engineered",
    "established", "executed", "expanded", "formulated", "implemented", "improved",
    "increased", "initiated", "integrated", "launched", "led", "managed", "maximized",
    "minimized", "modeled", "optimized", "orchestrated", "overhauled", "pioneered",
    "reduced", "refactored", "resolved", "revamped", "scaled", "spearheaded", "standardized",
    "strengthened", "streamlined", "transformed", "upgraded"
}


class ResumeService:
    async def extract_text_from_file(self, file: UploadFile) -> str:
        file_name = file.filename or ""
        lower_name = file_name.lower()
        if not (lower_name.endswith(".pdf") or lower_name.endswith(".txt")):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only PDF (.pdf) and Plain Text (.txt) files are supported.",
            )

        max_bytes = 5 * 1024 * 1024  # 5 MB
        contents = await file.read(max_bytes + 1)
        if len(contents) > max_bytes:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="File exceeds maximum allowed size of 5MB.",
            )

        if file_name.lower().endswith(".pdf"):
            try:
                reader = pypdf.PdfReader(io.BytesIO(contents))
                text = ""
                for page in reader.pages:
                    extracted = page.extract_text()
                    if extracted:
                        text += extracted + "\n"
                if not text.strip():
                    raise ValueError("No extractable text found in PDF. It might be a scanned image.")
                return text
            except Exception as e:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Failed to extract text from PDF: {str(e)}",
                )
        else:
            try:
                return contents.decode("utf-8", errors="ignore")
            except Exception as e:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Failed to read text file: {str(e)}",
                )

    async def analyze_resume_text(
        self,
        user: UserResponse,
        text: str,
        file_name: str = "Resume",
        target_role: Optional[str] = "Software Development Engineer",
        target_company: Optional[str] = "Google",
    ) -> ResumeAnalysisResponse:
        clean_text = text.strip()
        if len(clean_text) < 30:
            raise HTTPException(status_code=400, detail="Resume text is too short to analyze.")

        role = target_role or "Software Development Engineer"
        company = target_company or "Google"
        text_lower = clean_text.lower()
        words = re.findall(r"\b\w+\b", clean_text)
        word_count = len(words)

        # 1. Extract recognized technical keywords
        extracted_skills = [
            kw for kw in COMMON_TECH_KEYWORDS
            if re.search(r"\b" + re.escape(kw.lower()) + r"\b", text_lower)
        ]

        priority_pool = ["Data Structures", "Algorithms", "System Design", "SQL", "Git", "Docker", "REST API", "Python"]
        missing_keywords = [
            kw for kw in priority_pool
            if kw.lower() not in {s.lower() for s in extracted_skills}
        ][:6]

        # 2. Check sections & contact info
        has_sections = sum(
            1 for sec in ["education", "experience", "project", "skill"]
            if sec in text_lower
        )
        has_metrics = len(re.findall(r"\b\d+%|\b\d+\+|\b\d+x\b|\b\d+ms\b|\$\d+", clean_text))
        action_verb_hits = sum(1 for v in STRONG_ACTION_VERBS if re.search(r"\b" + v + r"\b", text_lower))

        # 3. Compute 5 ATS metrics
        keyword_score = min(100, 35 + len(extracted_skills) * 7)
        impact_score = min(100, 40 + has_metrics * 15 + action_verb_hits * 5)
        structure_score = min(100, 40 + has_sections * 15)
        length_score = 95 if 300 <= word_count <= 850 else 75 if 180 <= word_count <= 1100 else 55
        readability_score = min(100, 65 + (15 if "@" in clean_text else 0) + (15 if "github" in text_lower or "linkedin" in text_lower else 0))

        def _status(sc: int) -> str:
            return "pass" if sc >= 75 else "warning" if sc >= 55 else "fail"

        metrics = [
            ATSMetric(
                name="Keyword & Skill Density",
                score=keyword_score,
                status=_status(keyword_score),
                feedback=f"Detected {len(extracted_skills)} industry technical skills aligned with {role}.",
            ),
            ATSMetric(
                name="Quantified Impact (XYZ)",
                score=impact_score,
                status=_status(impact_score),
                feedback=f"Found {has_metrics} measurable metrics and {action_verb_hits} strong engineering action verbs.",
            ),
            ATSMetric(
                name="ATS Section Structure",
                score=structure_score,
                status=_status(structure_score),
                feedback=f"Identified {has_sections}/4 standard ATS headings (Education, Experience, Projects, Skills).",
            ),
            ATSMetric(
                name="Optimal Page Length",
                score=length_score,
                status=_status(length_score),
                feedback=f"Resume contains {word_count} words (ideal campus SDE target: 400–750 words).",
            ),
            ATSMetric(
                name="Contact & Profile Links",
                score=readability_score,
                status=_status(readability_score),
                feedback="Checked for email, GitHub, and LinkedIn portfolio links.",
            ),
        ]

        overall_score = int(sum(m.score for m in metrics) / len(metrics))
        tier = (
            "ATS Shortlist Ready" if overall_score >= 80
            else "Competitive Candidate" if overall_score >= 65
            else "Needs Optimization"
        )

        # 4. Generate Google XYZ Bullet Improvements & Recommendations (Gemini AI with heuristic fallback)
        ai_bullets, ai_recs = await self._generate_ai_resume_insights(
            clean_text=clean_text,
            role=role,
            company=company,
            extracted_skills=extracted_skills,
            missing_keywords=missing_keywords,
        )

        if ai_bullets:
            bullet_improvements = ai_bullets
        else:
            bullet_lines = [
                line.strip(" -•*\t")
                for line in clean_text.splitlines()
                if len(line.strip()) > 25 and not line.strip().isupper()
            ]
            sample_orig = bullet_lines[0] if bullet_lines else "Worked on backend APIs and database queries for the web app."
            sample_orig_2 = bullet_lines[1] if len(bullet_lines) > 1 else "Helped build the frontend dashboard using React."

            bullet_improvements = [
                BulletImprovement(
                    original_text=sample_orig[:160],
                    improved_text=f"Engineered scalable {role} modules using {extracted_skills[0] if extracted_skills else 'Python & SQL'}, reducing P95 API latency by 35% across 10,000+ simulated requests.",
                    rationale="Applies Google's XYZ formula: Accomplished [reduced latency] as measured by [35% across 10k requests] by doing [scalable engineering].",
                ),
                BulletImprovement(
                    original_text=sample_orig_2[:160],
                    improved_text=f"Spearheaded end-to-end feature delivery for {company}-grade workflows, automating CI/CD checks and cutting release verification time by 45%.",
                    rationale="Replaces passive phrasing with a strong action verb ('Spearheaded') and concrete time-savings metrics.",
                ),
            ]

        recommendations = ai_recs if ai_recs else [
            f"Incorporate missing high-priority keywords ({', '.join(missing_keywords[:3])}) into your Projects or Skills section." if missing_keywords else "Strong keyword coverage for target role!",
            "Ensure every project bullet includes at least one number (%, ms, users, or requests/sec).",
            "Keep your resume to a clean 1-page single-column layout without tables or graphics for 100% ATS parsing.",
        ]

        now = datetime.now(timezone.utc)
        analysis_id = str(ObjectId())
        doc = {
            "_id": ObjectId(analysis_id),
            "user_id": user.id,
            "file_name": file_name,
            "target_role": role,
            "target_company": company,
            "overall_score": overall_score,
            "tier": tier,
            "word_count": word_count,
            "metrics": [m.model_dump() for m in metrics],
            "extracted_skills": extracted_skills,
            "missing_critical_keywords": missing_keywords,
            "bullet_improvements": [b.model_dump() for b in bullet_improvements],
            "key_recommendations": recommendations,
            "created_at": now,
        }

        db = get_database()
        if db is not None:
            await db.resume_analyses.insert_one(doc)
            await dashboard_service.log_activity(
                user_id=user.id,
                activity_type="resume_analyzed",
                title=f"Analyzed Resume ({file_name})",
                description=f"ATS Score: {overall_score}% for {role} at {company}",
            )

        return ResumeAnalysisResponse(
            id=analysis_id,
            user_id=user.id,
            file_name=file_name,
            target_role=role,
            target_company=company,
            overall_score=overall_score,
            tier=tier,
            word_count=word_count,
            metrics=metrics,
            extracted_skills=extracted_skills,
            missing_critical_keywords=missing_keywords,
            bullet_improvements=bullet_improvements,
            key_recommendations=recommendations,
            created_at=now,
        )

    async def _generate_ai_resume_insights(
        self,
        clean_text: str,
        role: str,
        company: str,
        extracted_skills: List[str],
        missing_keywords: List[str],
    ) -> Tuple[Optional[List[BulletImprovement]], Optional[List[str]]]:
        if not (settings.GEMINI_API_KEY and settings.GEMINI_API_KEY.strip()):
            return None, None

        prompt = (
            f"You are an expert technical recruiter and ATS resume coach.\n"
            f"Target Role: {role}\n"
            f"Target Company: {company}\n"
            f"Detected Skills in Resume: {', '.join(extracted_skills) or 'None'}\n"
            f"Missing High-Priority Keywords: {', '.join(missing_keywords) or 'None'}\n\n"
            f"Resume Text:\n{clean_text[:3500]}\n\n"
            f"Return ONLY valid JSON with this exact structure:\n"
            f'{{\n'
            f'  "bullet_improvements": [\n'
            f'    {{"original_text": "exact line from resume", "improved_text": "Google XYZ rewrite", "rationale": "why it is stronger"}}\n'
            f'  ],\n'
            f'  "key_recommendations": ["actionable tip 1", "actionable tip 2", "actionable tip 3"]\n'
            f'}}\n'
            f"Rules: Pick 2 real lines from the resume for bullet_improvements. Keep rewrites grounded in the student's actual projects/skills (use [X%] placeholders if metrics are not in the resume rather than inventing fake numbers)."
        )

        url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.GEMINI_MODEL}:generateContent"
        headers = {
            "Content-Type": "application/json",
            "x-goog-api-key": settings.GEMINI_API_KEY.strip(),
        }
        payload = {
            "contents": [{"role": "user", "parts": [{"text": prompt}]}],
            "generationConfig": {
                "temperature": 0.4,
                "maxOutputTokens": 900,
                "responseMimeType": "application/json",
            },
        }

        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                resp = await client.post(url, headers=headers, json=payload)
            if resp.status_code != 200:
                logger.warning("Resume Gemini request returned status %s.", resp.status_code)
                return None, None

            data = resp.json()
            text_out = data.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0].get("text", "")
            parsed = json.loads(text_out)
            raw_bullets = parsed.get("bullet_improvements") or []
            raw_recs = parsed.get("key_recommendations") or []

            bullets = [
                BulletImprovement(
                    original_text=str(b["original_text"])[:200],
                    improved_text=str(b["improved_text"])[:320],
                    rationale=str(b["rationale"])[:320],
                )
                for b in raw_bullets[:3]
                if isinstance(b, dict) and b.get("original_text") and b.get("improved_text") and b.get("rationale")
            ]
            recs = [str(r) for r in raw_recs[:5] if isinstance(r, str) and r.strip()]
            return (bullets or None), (recs or None)
        except Exception:
            logger.warning("Resume Gemini insight generation failed; using heuristic fallback.")
            return None, None

    def _doc_to_response(self, doc: Dict[str, Any]) -> ResumeAnalysisResponse:
        return ResumeAnalysisResponse(
            id=str(doc["_id"]),
            user_id=doc["user_id"],
            file_name=doc.get("file_name", "Resume"),
            target_role=doc.get("target_role", "Software Development Engineer"),
            target_company=doc.get("target_company", "Google"),
            overall_score=doc.get("overall_score", 0),
            tier=doc.get("tier", "Evaluated"),
            word_count=doc.get("word_count", 0),
            metrics=[ATSMetric(**m) for m in doc.get("metrics", [])],
            extracted_skills=doc.get("extracted_skills", []),
            missing_critical_keywords=doc.get("missing_critical_keywords", []),
            bullet_improvements=[BulletImprovement(**b) for b in doc.get("bullet_improvements", [])],
            key_recommendations=doc.get("key_recommendations", []),
            created_at=doc.get("created_at", datetime.now(timezone.utc)),
        )

    async def get_latest_analysis(self, user_id: str) -> Optional[ResumeAnalysisResponse]:
        db = get_database()
        if db is None:
            return None
        doc = await db.resume_analyses.find_one(
            {"user_id": user_id},
            sort=[("created_at", -1)]
        )
        return self._doc_to_response(doc) if doc else None

    async def list_analysis_history(self, user_id: str) -> List[ResumeAnalysisResponse]:
        db = get_database()
        if db is None:
            return []
        docs = await db.resume_analyses.find({"user_id": user_id}).sort("created_at", -1).limit(15).to_list(15)
        return [self._doc_to_response(d) for d in docs]


resume_service = ResumeService()
