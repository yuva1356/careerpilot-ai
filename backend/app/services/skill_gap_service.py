from typing import Dict, Any, List
from app.schemas.auth import UserResponse
from app.services.profile_service import profile_service
from app.services.company_service import company_service

PROFICIENCY_RANK = {"missing": 0, "beginner": 1, "intermediate": 2, "advanced": 3}


class SkillGapService:
    async def analyze_gaps(self, user: UserResponse) -> Dict[str, Any]:
        profile = await profile_service.get_or_create_profile(user)
        companies = await company_service.list_companies(user=user)

        target_names = [t.lower() for t in (profile.target_companies or [])]
        target_companies_data = [c for c in companies if c["name"].lower() in target_names]
        if not target_companies_data and companies:
            target_companies_data = companies[:2]

        student_skill_map = {s.name.lower(): s for s in profile.skills}
        aggregated_req: Dict[str, Dict[str, Any]] = {}

        for comp in target_companies_data:
            for req in comp.get("required_skills", []):
                key = req["name"].lower()
                if key not in aggregated_req:
                    aggregated_req[key] = {
                        "skill_name": req["name"],
                        "category": req.get("category", "Core CS"),
                        "target_proficiency": req.get("proficiency", "intermediate"),
                        "demanded_by": [comp["name"]],
                    }
                else:
                    if comp["name"] not in aggregated_req[key]["demanded_by"]:
                        aggregated_req[key]["demanded_by"].append(comp["name"])
                    if PROFICIENCY_RANK.get(req.get("proficiency", "intermediate"), 2) > PROFICIENCY_RANK.get(aggregated_req[key]["target_proficiency"], 2):
                        aggregated_req[key]["target_proficiency"] = req.get("proficiency", "intermediate")

        critical_gaps: List[Dict[str, Any]] = []
        moderate_gaps: List[Dict[str, Any]] = []
        proficient_skills: List[Dict[str, Any]] = []
        category_matrix: Dict[str, Dict[str, int]] = {}

        rank = 1
        for key, req in aggregated_req.items():
            student_s = student_skill_map.get(key)
            student_prof = student_s.proficiency if student_s else None
            s_rank = PROFICIENCY_RANK.get(student_prof or "missing", 0)
            t_rank = PROFICIENCY_RANK.get(req["target_proficiency"], 2)

            if s_rank == 0:
                severity = "critical"
            elif s_rank < t_rank:
                severity = "moderate"
            else:
                severity = "proficient"

            cat = req["category"]
            if cat not in category_matrix:
                category_matrix[cat] = {"total": 0, "met": 0, "gaps": 0}
            category_matrix[cat]["total"] += 1
            if severity == "proficient":
                category_matrix[cat]["met"] += 1
            else:
                category_matrix[cat]["gaps"] += 1

            item = {
                "priority_rank": rank,
                "skill_name": req["skill_name"],
                "category": cat,
                "student_proficiency": student_prof,
                "target_proficiency": req["target_proficiency"],
                "severity": severity,
                "demanded_by": req["demanded_by"],
                "is_verified": student_s.is_verified if student_s else False,
            }
            rank += 1

            if severity == "critical":
                critical_gaps.append(item)
            elif severity == "moderate":
                moderate_gaps.append(item)
            else:
                proficient_skills.append(item)

        total_evaluated = len(aggregated_req)
        if total_evaluated > 0:
            match_score = int((len(proficient_skills) / total_evaluated) * 100)
            gap_percentage = max(0, 100 - match_score)
        else:
            match_score = 0
            gap_percentage = 0

        category_breakdown = []
        for cat_name, counts in category_matrix.items():
            tot = counts["total"]
            cov_pct = int((counts["met"] / tot) * 100) if tot > 0 else 0
            category_breakdown.append({
                "category": cat_name,
                "total": tot,
                "met": counts["met"],
                "gaps": counts["gaps"],
                "matched_count": counts["met"],
                "gap_count": counts["gaps"],
                "coverage_percentage": cov_pct,
            })

        top_actions = [
            f"Learn {g['skill_name']} (required by {', '.join(g['demanded_by'])})"
            for g in (critical_gaps + moderate_gaps)[:4]
        ]
        if not top_actions:
            top_actions = ["Verify your skills in the Assessment Center to lock in your readiness score."]

        return {
            "overall_match_score": match_score,
            "overall_gap_percentage": gap_percentage,
            "total_skills_evaluated": total_evaluated,
            "target_companies": profile.target_companies,
            "target_roles": profile.career_goals.target_roles,
            "critical_gaps": critical_gaps,
            "moderate_gaps": moderate_gaps,
            "proficient_skills": proficient_skills,
            "category_matrix": category_breakdown,
            "category_breakdown": category_breakdown,
            "top_priority_actions": top_actions,
        }


skill_gap_service = SkillGapService()
