from typing import List
from app.db.mongodb import get_database
from app.schemas.auth import UserResponse
from app.schemas.readiness import (
    PlacementReadinessResponse,
    ReadinessPillar,
    CompanyReadinessItem,
)
from app.services.profile_service import profile_service
from app.services.company_service import company_service
from app.services.roadmap_service import roadmap_service


class ReadinessService:
    async def get_placement_readiness(self, user: UserResponse) -> PlacementReadinessResponse:
        db = get_database()
        profile = await profile_service.get_or_create_profile(user)
        companies = await company_service.list_companies(user=user)
        roadmap = await roadmap_service.get_or_create_roadmap(user)

        verified_skills = [s.name for s in profile.skills if s.is_verified]
        skill_names_lower = {s.name.lower() for s in profile.skills}

        # Pillar 1: Profile & Academics (20%)
        acad_score = profile.completeness_percentage
        if profile.academic.cgpa and profile.academic.cgpa >= 8.0:
            acad_score = min(100, acad_score + 10)

        # Pillar 2: Verified Technical Skills (30%)
        verified_score = min(100, 30 + len(verified_skills) * 20)

        # Pillar 3: Curriculum & Roadmap Velocity (20%)
        roadmap_score = max(25, int(roadmap.get("progress_percentage", 0)))

        # Pillar 4: Resume ATS Readiness (15%)
        resume_score = 45
        if db is not None:
            latest_resume = await db.resume_analyses.find_one(
                {"user_id": user.id},
                sort=[("created_at", -1)]
            )
            if latest_resume:
                resume_score = int(latest_resume.get("overall_score", 65))

        # Pillar 5: Consistency & Streak (15%)
        streak_score = min(100, 40 + user.streak_count * 10)

        overall_score = int(
            acad_score * 0.20
            + verified_score * 0.30
            + roadmap_score * 0.20
            + resume_score * 0.15
            + streak_score * 0.15
        )

        tier = (
            "Offer Ready" if overall_score >= 85
            else "Strong Contender" if overall_score >= 70
            else "Emerging Contender" if overall_score >= 50
            else "Foundation Stage"
        )
        percentile = min(99, max(20, overall_score + 5))

        def _status(sc: int) -> str:
            return "strong" if sc >= 75 else "moderate" if sc >= 50 else "weak"

        pillars = [
            ReadinessPillar(
                name="Verified Technical Skills",
                score=verified_score,
                weight_percentage=30,
                description=f"{len(verified_skills)} diagnostic skill assessments passed.",
                status=_status(verified_score),
            ),
            ReadinessPillar(
                name="Profile & Academic Standing",
                score=acad_score,
                weight_percentage=20,
                description=f"Profile completeness is {profile.completeness_percentage}%.",
                status=_status(acad_score),
            ),
            ReadinessPillar(
                name="Roadmap Curriculum Velocity",
                score=roadmap_score,
                weight_percentage=20,
                description=f"{roadmap.get('completed_items', 0)} of {roadmap.get('total_items', 9)} core topics completed.",
                status=_status(roadmap_score),
            ),
            ReadinessPillar(
                name="Resume ATS Score",
                score=resume_score,
                weight_percentage=15,
                description="Evaluated against Google XYZ impact & ATS keyword standards.",
                status=_status(resume_score),
            ),
            ReadinessPillar(
                name="Preparation Consistency",
                score=streak_score,
                weight_percentage=15,
                description=f"Active {user.streak_count}-day learning streak.",
                status=_status(streak_score),
            ),
        ]

        target_names = [t.lower() for t in (profile.target_companies or ["Google", "Amazon"])]
        target_comps = [c for c in companies if c["name"].lower() in target_names] or companies[:2]

        company_readiness: List[CompanyReadinessItem] = []
        for comp in target_comps:
            missing = [
                r["name"]
                for r in comp.get("required_skills", [])
                if r["name"].lower() not in skill_names_lower
            ]
            match = comp.get("match_percentage", 50)
            blended = int((overall_score * 0.6) + (match * 0.4))
            verdict = (
                "High Probability" if blended >= 78
                else "Competitive" if blended >= 60
                else "Needs Upskilling"
            )
            company_readiness.append(
                CompanyReadinessItem(
                    company_name=comp["name"],
                    tier=comp.get("tier", "Tier 1"),
                    match_score=blended,
                    verdict=verdict,
                    missing_skills=missing,
                )
            )

        strengths = []
        if acad_score >= 70:
            strengths.append("Strong academic and profile foundation.")
        if verified_skills:
            strengths.append(f"Verified proficiency in {', '.join(verified_skills[:3])}.")
        if user.streak_count >= 3:
            strengths.append(f"Consistent {user.streak_count}-day preparation habit.")
        if not strengths:
            strengths.append("Profile initialized with clear target roles and companies.")

        improvements = []
        if len(verified_skills) < 2:
            improvements.append("Pass diagnostic tests in the Assessment Center to verify core CS skills.")
        if roadmap.get("progress_percentage", 0) < 50:
            improvements.append("Complete more DSA and System Design modules in your Placement Roadmap.")
        if resume_score < 70:
            improvements.append("Upload your resume to the AI Resume Analyzer to optimize ATS keywords.")
        if not improvements:
            improvements.append("Practice timed mock interviews with the AI Career Coach.")

        summary = (
            f"Your Placement Readiness Index is {overall_score}% ({tier}). "
            f"You are tracking toward {', '.join(profile.target_companies or ['Top Tech'])} "
            f"with {len(verified_skills)} verified skills."
        )

        return PlacementReadinessResponse(
            overall_score=overall_score,
            readiness_tier=tier,
            percentile_rank=percentile,
            summary=summary,
            pillars=pillars,
            company_readiness=company_readiness,
            strengths=strengths,
            critical_improvements=improvements,
        )


readiness_service = ReadinessService()
