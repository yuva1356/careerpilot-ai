import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.core.security import create_access_token


@pytest.mark.asyncio
async def test_health_and_ping(setup_mock_db):
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        res = await ac.get("/api/v1/health")
        assert res.status_code == 200
        assert res.json()["status"] == "ok"

        ping_res = await ac.get("/api/v1/health/ping")
        assert ping_res.status_code == 200
        assert ping_res.json()["ping"] == "pong"


@pytest.mark.asyncio
async def test_auth_security_and_verification_flow(setup_mock_db):
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        # 1. Public registration attempting role="admin" must be forced to "student"
        reg = await ac.post("/api/v1/auth/register", json={
            "full_name": "Test Student",
            "email": "student@example.com",
            "password": "Password123",
            "role": "admin"
        })
        assert reg.status_code == 200
        dev_otp = reg.json().get("dev_otp")
        assert dev_otp

        # 2. Unverified login must be rejected with 403
        unverified_login = await ac.post("/api/v1/auth/login", json={
            "email": "student@example.com",
            "password": "Password123"
        })
        assert unverified_login.status_code == 403

        # 3. verify_otp with non-email_verification purpose must be rejected
        bad_purpose = await ac.post("/api/v1/auth/verify-otp", json={
            "email": "student@example.com",
            "otp": dev_otp,
            "purpose": "password_reset"
        })
        assert bad_purpose.status_code == 400

        # 4. Valid verification succeeds and returns student role
        ver = await ac.post("/api/v1/auth/verify-otp", json={
            "email": "student@example.com",
            "otp": dev_otp,
            "purpose": "email_verification"
        })
        assert ver.status_code == 200
        assert "access_token" in ver.json()
        assert ver.json()["user"]["role"] == "student"

        # 5. Verified login succeeds
        login = await ac.post("/api/v1/auth/login", json={
            "email": "student@example.com",
            "password": "Password123"
        })
        assert login.status_code == 200
        assert login.json()["user"]["email"] == "student@example.com"


@pytest.mark.asyncio
async def test_core_modules_and_contracts(setup_mock_db):
    user_res = await setup_mock_db.users.insert_one({
        "email": "rohan@example.com",
        "full_name": "Rohan Gupta",
        "hashed_password": "hash",
        "role": "student",
        "is_verified": True,
        "is_active": True,
        "streak_count": 4,
    })
    user_id = str(user_res.inserted_id)
    token = create_access_token(subject=user_id, role="student")
    headers = {"Authorization": f"Bearer {token}"}

    admin_res = await setup_mock_db.users.insert_one({
        "email": "admin@example.com",
        "full_name": "Placement Admin",
        "hashed_password": "hash",
        "role": "admin",
        "is_verified": True,
        "is_active": True,
    })
    admin_token = create_access_token(subject=str(admin_res.inserted_id), role="admin")
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        # Profile
        prof = await ac.get("/api/v1/profile/me", headers=headers)
        assert prof.status_code == 200
        assert prof.json()["full_name"] == "Rohan Gupta"

        # Dashboard
        dash = await ac.get("/api/v1/dashboard/overview", headers=headers)
        assert dash.status_code == 200
        assert "readiness" in dash.json()

        # Public Companies & Detail contract (hiring_process, culture_summary)
        comps = await ac.get("/api/v1/companies")
        assert comps.status_code == 200
        assert len(comps.json()) >= 5

        comp_detail = await ac.get("/api/v1/companies/google", headers=headers)
        assert comp_detail.status_code == 200
        cd = comp_detail.json()
        assert isinstance(cd["hiring_process"], list) and len(cd["hiring_process"]) > 0
        assert "culture_summary" in cd
        assert "matched_skills_count" in cd

        # Assessments runner + submit + result contract
        assm = await ac.get("/api/v1/assessments", headers=headers)
        assert assm.status_code == 200

        test_data = await ac.get("/api/v1/assessments/dsa-core/test", headers=headers)
        assert test_data.status_code == 200
        assert "question_text" in test_data.json()["questions"][0]

        sub = await ac.post("/api/v1/assessments/dsa-core/submit", json={
            "answers": {"dsa-1": 1, "dsa-2": 1},
            "time_taken_seconds": 45
        }, headers=headers)
        assert sub.status_code == 200
        sub_json = sub.json()
        assert "question_reviews" in sub_json
        assert "percentage" in sub_json

        res_get = await ac.get(f"/api/v1/assessments/attempts/{sub_json['attempt_id']}", headers=headers)
        assert res_get.status_code == 200
        assert res_get.json()["assessment_slug"] == "dsa-core"

        # Resume file upload contract (.txt + rejects .exe)
        bad_upload = await ac.post(
            "/api/v1/resumes/upload",
            files={"file": ("malware.exe", b"MZ...", "application/octet-stream")},
            headers=headers,
        )
        assert bad_upload.status_code == 400

        txt_upload = await ac.post(
            "/api/v1/resumes/upload",
            files={"file": ("resume.txt", b"Built REST APIs with Python, FastAPI, SQL, Docker, and Git. Improved latency by 35%.", "text/plain")},
            headers=headers,
        )
        assert txt_upload.status_code == 200
        assert txt_upload.json()["overall_score"] > 0

        # Coach greeting & mock interview
        greet = await ac.post("/api/v1/coach/message", json={
            "message": "hi",
            "context_mode": "general"
        }, headers=headers)
        assert greet.status_code == 200
        assert "Rohan" in greet.json()["messages"][-1]["content"]

        # Admin stats & students contract (and student blocked with 403)
        forbidden = await ac.get("/api/v1/admin/stats", headers=headers)
        assert forbidden.status_code == 403

        stats = await ac.get("/api/v1/admin/stats", headers=admin_headers)
        assert stats.status_code == 200
        assert "avg_readiness_score" in stats.json()
        assert "total_verified_skills" in stats.json()

        students = await ac.get("/api/v1/admin/students?search=Rohan", headers=admin_headers)
        assert students.status_code == 200
        assert len(students.json()) == 1
        assert "target_roles" in students.json()[0]
        assert "readiness_score" in students.json()[0]


@pytest.mark.asyncio
async def test_coach_context_aggregation_scenarios(setup_mock_db):
    from datetime import datetime, timezone
    from app.schemas.auth import UserResponse
    from app.services.coach_service import coach_service

    now = datetime.now(timezone.utc)

    # Scenario A: Student with incomplete profile, no assessments, no roadmap, no resume
    u_empty = await setup_mock_db.users.insert_one({
        "email": "empty@example.com",
        "full_name": "Asha Nair",
        "hashed_password": "hash",
        "role": "student",
        "is_verified": True,
        "is_active": True,
        "streak_count": 0,
    })
    user_empty = UserResponse(
        id=str(u_empty.inserted_id),
        full_name="Asha Nair",
        email="empty@example.com",
        role="student",
        is_verified=True,
        is_active=True,
        streak_count=0,
    )
    ctx_empty = await coach_service.get_candidate_context(user_empty)
    assert ctx_empty.readiness_score == 0
    assert ctx_empty.readiness_tier == "Not Evaluated"
    assert ctx_empty.target_roles == []
    assert ctx_empty.target_companies == []
    assert ctx_empty.verified_skills == []
    assert ctx_empty.self_reported_skills == []
    assert ctx_empty.academic_info is None
    assert ctx_empty.assessment_summary == []
    assert ctx_empty.roadmap_progress is None
    assert ctx_empty.latest_resume is None
    assert ctx_empty.company_benchmarks == []

    # Scenario B: Student with complete profile, verified vs unverified skills, assessments, roadmap, resume, and missing company
    u_full = await setup_mock_db.users.insert_one({
        "email": "full@example.com",
        "full_name": "Vikram Mehta",
        "hashed_password": "hash",
        "role": "student",
        "is_verified": True,
        "is_active": True,
        "streak_count": 5,
    })
    uid_full = str(u_full.inserted_id)
    user_full = UserResponse(
        id=uid_full,
        full_name="Vikram Mehta",
        email="full@example.com",
        role="student",
        is_verified=True,
        is_active=True,
        streak_count=5,
    )

    await setup_mock_db.profiles.insert_one({
        "user_id": uid_full,
        "academic": {"college_name": "NIT Trichy", "degree": "B.Tech", "branch": "CSE", "cgpa": 8.7},
        "career_goals": {"target_roles": ["Backend Engineer"]},
        "target_companies": ["Google", "UnknownStartupXYZ"],
        "skills": [
            {"name": "Data Structures & Algorithms", "category": "Core CS", "proficiency": "advanced", "is_verified": True},
            {"name": "Python", "category": "Programming", "proficiency": "intermediate", "is_verified": False},
        ],
    })
    await setup_mock_db.assessment_attempts.insert_one({
        "user_id": uid_full,
        "slug": "dsa-core",
        "title": "Data Structures & Algorithms Diagnostic",
        "skill_name": "Data Structures & Algorithms",
        "score_percentage": 88,
        "passed": True,
        "created_at": now,
    })
    await setup_mock_db.roadmaps.insert_one({
        "user_id": uid_full,
        "phases": [
            {
                "phase_number": 1,
                "items": [
                    {"id": "t1", "title": "Arrays", "status": "completed"},
                    {"id": "t2", "title": "Graphs", "status": "not_started"},
                ],
            }
        ],
    })
    await setup_mock_db.resume_analyses.insert_one({
        "user_id": uid_full,
        "file_name": "vikram_resume.pdf",
        "overall_score": 82,
        "tier": "ATS Shortlist Ready",
        "missing_critical_keywords": ["Docker"],
        "created_at": now,
    })

    ctx_full = await coach_service.get_candidate_context(user_full)
    assert ctx_full.readiness_score > 0
    assert ctx_full.academic_info["college_name"] == "NIT Trichy"
    assert ctx_full.verified_skills == ["Data Structures & Algorithms"]
    assert len(ctx_full.self_reported_skills) == 1
    assert ctx_full.self_reported_skills[0]["name"] == "Python"
    assert len(ctx_full.assessment_summary) == 1
    assert ctx_full.assessment_summary[0]["score_percentage"] == 88
    assert ctx_full.roadmap_progress["completed_items"] == 1
    assert ctx_full.roadmap_progress["total_items"] == 2
    assert ctx_full.roadmap_progress["progress_percentage"] == 50
    assert ctx_full.latest_resume["overall_score"] == 82

    # Known vs missing company data
    bench_by_name = {b["name"]: b for b in ctx_full.company_benchmarks}
    assert bench_by_name["Google"]["data_available"] is True
    assert len(bench_by_name["Google"]["hiring_rounds"]) > 0
    assert bench_by_name["UnknownStartupXYZ"]["data_available"] is False
    assert bench_by_name["UnknownStartupXYZ"]["required_skills"] == []


@pytest.mark.asyncio
async def test_coach_phase3_followups_gemini_and_isolation(setup_mock_db, monkeypatch):
    from datetime import datetime, timezone
    from unittest.mock import AsyncMock
    import httpx
    from app.core.config import settings

    now = datetime.now(timezone.utc)

    # Create User A (rich context) and User B (isolated)
    ua_res = await setup_mock_db.users.insert_one({
        "email": "usera@example.com",
        "full_name": "Kiran Rao",
        "hashed_password": "hash",
        "role": "student",
        "is_verified": True,
        "is_active": True,
        "streak_count": 3,
    })
    ua_id = str(ua_res.inserted_id)
    headers_a = {"Authorization": f"Bearer {create_access_token(subject=ua_id, role='student')}"}

    ub_res = await setup_mock_db.users.insert_one({
        "email": "userb@example.com",
        "full_name": "Maya Sen",
        "hashed_password": "hash",
        "role": "student",
        "is_verified": True,
        "is_active": True,
        "streak_count": 1,
    })
    ub_id = str(ub_res.inserted_id)
    headers_b = {"Authorization": f"Bearer {create_access_token(subject=ub_id, role='student')}"}

    await setup_mock_db.profiles.insert_one({
        "user_id": ua_id,
        "career_goals": {"target_roles": ["Software Development Engineer"]},
        "target_companies": ["Google", "MissingCorp99"],
        "skills": [
            {"name": "Data Structures & Algorithms", "category": "Core CS", "proficiency": "advanced", "is_verified": True},
            {"name": "Python", "category": "Programming", "proficiency": "beginner", "is_verified": False},
        ],
    })
    await setup_mock_db.assessment_attempts.insert_one({
        "user_id": ua_id,
        "slug": "dsa-core",
        "title": "DSA Diagnostic",
        "skill_name": "Data Structures & Algorithms",
        "score_percentage": 90,
        "passed": True,
        "created_at": now,
    })
    await setup_mock_db.roadmaps.insert_one({
        "user_id": ua_id,
        "phases": [{"phase_number": 1, "items": [{"id": "t1", "title": "Dynamic Programming", "status": "not_started"}]}],
    })

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        # 1. Fallback multi-turn follow-ups (no Gemini key)
        monkeypatch.setattr(settings, "GEMINI_API_KEY", "")

        r1 = await ac.post("/api/v1/coach/message", json={"message": "What should I study next?"}, headers=headers_a)
        assert r1.status_code == 200
        m1 = r1.json()["messages"][-1]
        assert m1["response_source"] == "fallback"
        assert "Dynamic Programming" in m1["content"] or "Python" in m1["content"]

        # Follow-up: "Explain the second step"
        r2 = await ac.post("/api/v1/coach/message", json={"message": "Explain the second step"}, headers=headers_a)
        assert r2.status_code == 200
        m2 = r2.json()["messages"][-1]
        assert m2["response_source"] == "fallback"
        assert "Step 2" in m2["content"]

        # Direct query: "what skills i have rn"
        r_skills = await ac.post("/api/v1/coach/message", json={"message": "what skills i have rn"}, headers=headers_a)
        assert r_skills.status_code == 200
        m_skills = r_skills.json()["messages"][-1]
        assert m_skills["response_source"] == "fallback"
        assert "Data Structures & Algorithms" in m_skills["content"]
        assert "Python" in m_skills["content"]
        assert "Self-Reported" in m_skills["content"]

        # Follow-up: "What about Amazon?" (verified DB record)
        r3 = await ac.post("/api/v1/coach/message", json={"message": "What about Amazon?"}, headers=headers_a)
        assert r3.status_code == 200
        m3 = r3.json()["messages"][-1]
        assert "Amazon" in m3["content"]
        assert "Verified Database Information" in m3["content"]

        # Missing company limitation: "What about MissingCorp99?"
        r4 = await ac.post("/api/v1/coach/message", json={"message": "What about MissingCorp99?"}, headers=headers_a)
        assert r4.status_code == 200
        m4 = r4.json()["messages"][-1]
        assert "not currently available" in m4["content"]

        # 2. Gemini API success: verify x-goog-api-key header, no key in URL, rich context in prompt, response_source == "gemini"
        fake_secret = "FAKE_SECRET_KEY_DO_NOT_LEAK"
        monkeypatch.setattr(settings, "GEMINI_API_KEY", fake_secret)
        captured_calls = []

        class MockResponse:
            def __init__(self, status_code, json_data):
                self.status_code = status_code
                self._json = json_data

            def json(self):
                return self._json

        orig_post = httpx.AsyncClient.post

        async def mock_post(self, url, *args, headers=None, json=None, **kwargs):
            if str(url).startswith("https://generativelanguage.googleapis.com"):
                captured_calls.append({"url": str(url), "headers": headers or {}, "json": json or {}})
                return MockResponse(200, {
                    "candidates": [{"content": {"parts": [{"text": "Personalized Gemini advice for Kiran!"}]}}]
                })
            return await orig_post(self, url, *args, headers=headers, json=json, **kwargs)

        monkeypatch.setattr(httpx.AsyncClient, "post", mock_post)

        rg = await ac.post("/api/v1/coach/message", json={"message": "How do I prepare for Google?"}, headers=headers_a)
        assert rg.status_code == 200
        mg = rg.json()["messages"][-1]
        assert mg["response_source"] == "gemini"
        assert "Personalized Gemini advice" in mg["content"]
        assert len(captured_calls) == 1
        call = captured_calls[0]
        assert fake_secret not in call["url"]
        assert call["headers"].get("x-goog-api-key") == fake_secret
        sys_text = call["json"]["system_instruction"]["parts"][0]["text"]
        assert "DSA Diagnostic: 90%" in sys_text
        assert "Dynamic Programming" in sys_text
        assert "Python (beginner)" in sys_text
        assert "MissingCorp99 (NO VERIFIED DB RECORD)" in sys_text

        # 3. Gemini 401 Auth failure & 429 Rate limit -> graceful fallback, response_source == "fallback", no key leaked
        async def mock_post_401(self, url, *args, headers=None, json=None, **kwargs):
            if str(url).startswith("https://generativelanguage.googleapis.com"):
                return MockResponse(401, {"error": {"message": "API key invalid"}})
            return await orig_post(self, url, *args, headers=headers, json=json, **kwargs)

        monkeypatch.setattr(httpx.AsyncClient, "post", mock_post_401)
        r401 = await ac.post("/api/v1/coach/message", json={"message": "hi"}, headers=headers_a)
        assert r401.status_code == 200
        m401 = r401.json()["messages"][-1]
        assert m401["response_source"] == "fallback"
        assert "authentication failed" in m401["content"].lower()
        assert fake_secret not in m401["content"]

        async def mock_post_429(self, url, *args, headers=None, json=None, **kwargs):
            if str(url).startswith("https://generativelanguage.googleapis.com"):
                return MockResponse(429, {"error": {"message": "Quota exceeded"}})
            return await orig_post(self, url, *args, headers=headers, json=json, **kwargs)

        monkeypatch.setattr(httpx.AsyncClient, "post", mock_post_429)
        r429 = await ac.post("/api/v1/coach/message", json={"message": "hi"}, headers=headers_a)
        assert r429.status_code == 200
        m429 = r429.json()["messages"][-1]
        assert m429["response_source"] == "fallback"
        assert "rate limit or quota" in m429["content"].lower()

        # 4. User-specific conversation isolation: User B must NOT see User A's messages
        monkeypatch.setattr(settings, "GEMINI_API_KEY", "")
        conv_b = await ac.get("/api/v1/coach/conversation", headers=headers_b)
        assert conv_b.status_code == 200
        b_msgs = conv_b.json()["messages"]
        assert len(b_msgs) == 1
        assert "Maya Sen" in b_msgs[0]["content"]
        assert all("Kiran" not in m["content"] for m in b_msgs)


@pytest.mark.asyncio
async def test_progress_and_skill_gap_contracts(setup_mock_db, monkeypatch):
    from datetime import datetime, timezone
    from app.services.company_service import company_service

    u_res = await setup_mock_db.users.insert_one({
        "email": "p0fix@example.com",
        "full_name": "Neha Verma",
        "hashed_password": "hash",
        "role": "student",
        "is_verified": True,
        "is_active": True,
        "streak_count": 2,
    })
    uid = str(u_res.inserted_id)
    headers = {"Authorization": f"Bearer {create_access_token(subject=uid, role='student')}"}

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        # 1. Progress with zero activities -> 0.0 hours logged (no hardcoded weights)
        p_empty = await ac.get("/api/v1/progress/summary", headers=headers)
        assert p_empty.status_code == 200
        pe = p_empty.json()
        assert pe["weekly_hours_logged"] == 0.0
        assert len(pe["weekly_velocity"]) == 7
        assert pe["weekly_velocity"] == pe["daily_velocity"]
        assert all(d["hours_spent"] == 0.0 for d in pe["weekly_velocity"])
        assert len(pe["category_progress"]) > 0
        assert "completed_topics" in pe["category_progress"][0]
        assert "total_topics" in pe["category_progress"][0]
        assert len(pe["milestones"]) > 0
        assert "icon_type" in pe["milestones"][0]
        assert "description" in pe["milestones"][0]

        # Complete a roadmap item -> logs real activity -> weekly_hours_logged > 0
        rm_patch = await ac.patch("/api/v1/roadmaps/items/p1-arrays-hashing/status", json={"status": "completed"}, headers=headers)
        assert rm_patch.status_code == 200

        p_active = await ac.get("/api/v1/progress/summary", headers=headers)
        assert p_active.status_code == 200
        pa = p_active.json()
        assert pa["weekly_hours_logged"] >= 0.5
        assert pa["weekly_velocity"][-1]["hours_spent"] >= 0.5

        # 2. Skill Gap contract with real company data
        sg = await ac.get("/api/v1/skill-gap/analysis", headers=headers)
        assert sg.status_code == 200
        sg_data = sg.json()
        assert sg_data["total_skills_evaluated"] > 0
        assert sg_data["overall_match_score"] + sg_data["overall_gap_percentage"] == 100
        assert len(sg_data["category_breakdown"]) > 0
        cat0 = sg_data["category_breakdown"][0]
        assert "coverage_percentage" in cat0
        assert "matched_count" in cat0
        assert "gap_count" in cat0
        assert cat0["matched_count"] + cat0["gap_count"] == cat0["total"]

        # 3. Skill Gap empty-data case (no companies / no required skills)
        async def empty_companies(*args, **kwargs):
            return []

        monkeypatch.setattr(company_service, "list_companies", empty_companies)
        sg_empty = await ac.get("/api/v1/skill-gap/analysis", headers=headers)
        assert sg_empty.status_code == 200
        sge = sg_empty.json()
        assert sge["total_skills_evaluated"] == 0
        assert sge["overall_match_score"] == 0
        assert sge["overall_gap_percentage"] == 0
        assert sge["category_breakdown"] == []


@pytest.mark.asyncio
async def test_resume_analyzer_gemini_and_fallback(setup_mock_db, monkeypatch):
    import json
    import httpx
    from app.core.config import settings

    u_res = await setup_mock_db.users.insert_one({
        "email": "resai@example.com",
        "full_name": "Arjun Das",
        "hashed_password": "hash",
        "role": "student",
        "is_verified": True,
        "is_active": True,
    })
    headers = {"Authorization": f"Bearer {create_access_token(subject=str(u_res.inserted_id), role='student')}"}

    fake_secret = "FAKE_RESUME_KEY"
    monkeypatch.setattr(settings, "GEMINI_API_KEY", fake_secret)
    orig_post = httpx.AsyncClient.post

    class MockResp:
        def __init__(self, code, data):
            self.status_code = code
            self._data = data

        def json(self):
            return self._data

    async def mock_gemini_resume(self, url, *args, headers=None, json=None, **kwargs):
        if str(url).startswith("https://generativelanguage.googleapis.com"):
            assert headers.get("x-goog-api-key") == fake_secret
            assert fake_secret not in str(url)
            ai_json = {
                "bullet_improvements": [
                    {
                        "original_text": "Built REST APIs with Python and FastAPI.",
                        "improved_text": "Architected FastAPI REST endpoints in Python, cutting response latency by [X%] for campus users.",
                        "rationale": "Quantifies impact using Google XYZ structure.",
                    }
                ],
                "key_recommendations": ["Add Docker and SQL metrics to project bullets."],
            }
            import json as _json
            return MockResp(200, {"candidates": [{"content": {"parts": [{"text": _json.dumps(ai_json)}]}}]})
        return await orig_post(self, url, *args, headers=headers, json=json, **kwargs)

    monkeypatch.setattr(httpx.AsyncClient, "post", mock_gemini_resume)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        res = await ac.post("/api/v1/resumes/analyze-text", json={
            "raw_text": "Education: B.Tech CSE. Built REST APIs with Python and FastAPI for student portal.",
            "target_role": "Backend Engineer",
            "target_company": "Google",
        }, headers=headers)
        assert res.status_code == 200
        data = res.json()
        assert data["bullet_improvements"][0]["improved_text"].startswith("Architected FastAPI")
        assert data["key_recommendations"] == ["Add Docker and SQL metrics to project bullets."]


@pytest.mark.asyncio
async def test_otp_email_delivery_production_behavior(setup_mock_db, monkeypatch):
    import httpx
    from app.core.config import settings

    monkeypatch.setattr(settings, "DEBUG", False)
    monkeypatch.setattr(settings, "BREVO_API_KEY", "")
    monkeypatch.setattr(settings, "RESEND_API_KEY", "")
    monkeypatch.setattr(settings, "SMTP_USER", "")
    monkeypatch.setattr(settings, "SMTP_PASSWORD", "")

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        # 1. Production with no working email provider -> 503 instead of silent failure
        fail_res = await ac.post("/api/v1/auth/register", json={
            "full_name": "Prod Student",
            "email": "prod_fail@example.com",
            "password": "Password123",
            "role": "student",
        })
        assert fail_res.status_code == 503

        # 2. Production with Brevo HTTPS API -> 200 and no dev_otp leaked
        monkeypatch.setattr(settings, "BREVO_API_KEY", "fake-brevo-key")
        monkeypatch.setattr(settings, "EMAILS_FROM_EMAIL", "acareerpilot@gmail.com")
        captured = []

        class MockBrevoResp:
            status_code = 201
            text = '{"messageId":"123"}'

        orig_post = httpx.AsyncClient.post

        async def mock_brevo_post(self, url, *args, headers=None, json=None, **kwargs):
            if str(url).startswith("https://api.brevo.com"):
                captured.append({"headers": headers or {}, "json": json or {}})
                return MockBrevoResp()
            return await orig_post(self, url, *args, headers=headers, json=json, **kwargs)

        monkeypatch.setattr(httpx.AsyncClient, "post", mock_brevo_post)

        ok_res = await ac.post("/api/v1/auth/register", json={
            "full_name": "Prod Student",
            "email": "prod_ok@example.com",
            "password": "Password123",
            "role": "student",
        })
        assert ok_res.status_code == 200
        assert "dev_otp" not in ok_res.json()
        assert len(captured) == 1
        assert captured[0]["headers"]["api-key"] == "fake-brevo-key"
        assert captured[0]["json"]["to"][0]["email"] == "prod_ok@example.com"




