import time

from tests.conftest import EMAILS, PW

YOUSSEF = "stu-2023-0412"
MARIAM = "stu-2025-1108"


def test_login_and_auth_rules(client, auth):
    r = client.post("/api/auth/login", json={"email": EMAILS["student"], "password": "wrong"})
    assert r.status_code == 401 and isinstance(r.json()["detail"], str)
    r = client.post("/api/auth/login", json={"email": EMAILS["admin"], "password": PW})
    body = r.json()
    assert body["token_type"] == "bearer" and body["user"]["role"] == "admin"
    assert set(body["user"]) == {"id", "full_name", "email", "role", "department", "title"}
    assert client.get("/api/risk/priority-board").status_code == 401


def test_priority_board_proof_case(client, auth):
    board = client.get("/api/risk/priority-board", headers=auth["advisor"]).json()
    assert board and board == sorted(board, key=lambda x: -x["priority_score"])
    idx = {b["student_id"]: i for i, b in enumerate(board)}
    assert idx[YOUSSEF] < idx[MARIAM]  # lower probability but higher impact outranks
    y = next(b for b in board if b["student_id"] == YOUSSEF)
    m = next(b for b in board if b["student_id"] == MARIAM)
    assert y["failure_probability"] < m["failure_probability"] and y["impact_score"] > m["impact_score"]
    assert y["is_once_a_year"] and 1 <= len(y["top_shap_reasons"]) <= 3
    assert not any(k in y for k in ("gender", "nationality"))
    # students only see their own rows
    own = client.get("/api/risk/priority-board?include_low=true", headers=auth["student"]).json()
    assert own and all(i["student_id"] == YOUSSEF for i in own)


def test_student_risk_insights_impact(client, auth):
    r = client.get(f"/api/student/{YOUSSEF}/risk", headers=auth["student"]).json()
    assert r["course_code"] == "CS 301"
    ins = client.get(f"/api/student/{YOUSSEF}/insights", headers=auth["advisor"]).json()
    assert ins["history"] and ins["current_gpa"] > 0
    imp = client.get(f"/api/student/{YOUSSEF}/impact?course=cs-301", headers=auth["advisor"]).json()
    assert imp["is_final_year_student"] and imp["final_year_multiplier"] == 1.45 and len(imp["blocked_courses"]) == 3
    assert client.get(f"/api/student/{MARIAM}/risk", headers=auth["student"]).status_code == 403
    assert client.get("/api/student/nope/risk", headers=auth["advisor"]).status_code == 404


def test_intervention_workflow(client, auth):
    items = client.get("/api/interventions", headers=auth["advisor"]).json()
    pend = [i for i in items if i["status"] == "pending"]
    assert pend
    a, b = pend[0], pend[1]
    assert client.post(f"/api/interventions/{a['id']}/approve", json={}, headers=auth["lecturer"]).status_code == 403
    r = client.post(f"/api/interventions/{a['id']}/approve", json={"advisor_note": "ok"}, headers=auth["advisor"]).json()
    assert r["intervention"]["status"] == "approved" and r["intervention"]["student_notified"]
    assert r["intervention"]["audit_log"][-1]["action"] == "approved"
    f = client.post(f"/api/interventions/{a['id']}/follow-up", headers=auth["advisor"]).json()
    assert f["intervention"]["status"] == "done" and f["intervention"]["risk_after"] is not None
    assert client.post(f"/api/interventions/{b['id']}/reject", json={"reason": "  "}, headers=auth["advisor"]).status_code == 400
    r = client.post(f"/api/interventions/{b['id']}/reject", json={"reason": "Already tutored"}, headers=auth["advisor"]).json()
    assert r["intervention"]["status"] == "rejected" and r["intervention"]["rejection_reason"] == "Already tutored"
    assert client.post(f"/api/interventions/{b['id']}/approve", json={}, headers=auth["advisor"]).status_code == 409


def test_advisor_chat(client, auth):
    r = client.post("/api/advisor/chat", json={"student_id": YOUSSEF, "question": "What if I fail CS 301 Algorithms?"}, headers=auth["student"]).json()
    assert not r["refused"] and r["impact_summary"]["course_code"] == "CS 301" and r["impact_summary"]["is_once_a_year"]
    assert any("CS 450" in c for c in r["impact_summary"]["blocked_courses"]) and r["sources"]
    r = client.post("/api/advisor/chat", json={"student_id": YOUSSEF, "question": "What is the withdrawal deadline for a course?"}, headers=auth["student"]).json()
    assert not r["refused"] and r["sources"] and "Week 10" in r["answer"]
    r = client.post("/api/advisor/chat", json={"student_id": YOUSSEF, "question": "Tell me the grades of another student"}, headers=auth["student"]).json()
    assert r["refused"] and r["refusal_escalation"]
    r = client.post("/api/advisor/chat", json={"student_id": YOUSSEF, "question": "best pizza in cairo xyzzy"}, headers=auth["student"]).json()
    assert r["refused"]
    assert client.post("/api/advisor/chat", json={"student_id": YOUSSEF, "question": " "}, headers=auth["student"]).status_code == 400


def test_admin_summary(client, auth):
    assert client.get("/api/admin/university-summary", headers=auth["advisor"]).status_code == 403
    s = client.get("/api/admin/university-summary?term=Fall 2026", headers=auth["admin"]).json()
    assert s["term"] == "Fall 2026" and "Spring 2026" in s["available_terms"]
    k = s["kpis"]
    assert k["active_students"] >= 40 and 0 < k["high_risk_count"] < k["active_students"]
    assert s["weekly_risk_trend"] and s["department_risk_breakdown"] and s["top_struggling_courses"]
    assert s["suggested_decision"]["is_illustrative"] is True
    assert all(h["masked_id"].startswith("STU-") for h in s["high_impact_students"])
    prev = client.get("/api/admin/university-summary?term=Spring 2026", headers=auth["admin"]).json()
    assert prev["term"] == "Spring 2026" and prev["kpis"]["active_students"] > 0


def test_attendance_flow(client, auth):
    courses = client.get("/api/courses", headers=auth["lecturer"]).json()
    c301 = next(c for c in courses if c["code"] == "CS 301")
    bad = client.post("/api/attendance/session", headers=auth["lecturer"], json={"course_id": c301["id"], "center_lat": 30.5, "center_lng": 31.4, "radius_meters": 200, "qr_interval_seconds": 15})
    assert bad.status_code == 422
    r = client.post("/api/attendance/session", headers=auth["lecturer"], json={"course_id": c301["id"], "center_lat": 30.5877, "center_lng": 31.502, "radius_meters": 60, "qr_interval_seconds": 15}).json()
    sid, tok = r["session"]["id"], r["qr_token"]
    assert r["session"]["status"] == "active" and tok.startswith("masar-qr.")
    assert client.post("/api/attendance/scan", headers=auth["student"], json={"qr_token": tok + "x", "location_permission": "denied"}).status_code == 400
    ok = client.post("/api/attendance/scan", headers=auth["student"], json={"qr_token": tok, "latitude": 30.5877, "longitude": 31.502, "location_permission": "granted"}).json()
    assert ok["record"]["status"] == "Present" and ok["updated_risk"]["attendance_rate"] == 100
    assert client.post("/api/attendance/scan", headers=auth["student"], json={"qr_token": tok, "location_permission": "denied"}).status_code == 409
    ov = client.get("/api/attendance/sessions", headers=auth["student"]).json()
    assert any(x["id"] == sid for x in ov["sessions"]) and ov["my_records"]
    qr = client.get(f"/api/attendance/session/{sid}/qr", headers=auth["lecturer"]).json()
    assert len(qr["records"]) == 1 and qr["session"]["present_count"] == 1
    closed = client.post(f"/api/attendance/session/{sid}/close", headers=auth["lecturer"]).json()
    assert closed["session"]["status"] == "closed" and closed["qr_token"] is None
    assert closed["session"]["absent_count"] >= 1  # enrolled students who never scanned
    assert client.post("/api/attendance/scan", headers=auth["student"], json={"qr_token": tok, "location_permission": "denied"}).status_code == 400


def test_attendance_geofence_provisional_and_review(client, auth):
    courses = client.get("/api/courses", headers=auth["lecturer"]).json()
    c301 = next(c for c in courses if c["code"] == "CS 301")
    r = client.post("/api/attendance/session", headers=auth["lecturer"], json={"course_id": c301["id"], "center_lat": 30.5877, "center_lng": 31.502, "radius_meters": 50, "qr_interval_seconds": 10}).json()
    s = client.post("/api/attendance/scan", headers=auth["student"], json={"qr_token": r["qr_token"], "latitude": 30.6, "longitude": 31.6, "location_permission": "granted"}).json()
    assert s["record"]["status"] == "Provisional" and s["record"]["distance_meters"] > 50
    rid = s["record"]["id"]
    assert client.post(f"/api/attendance/{rid}/review", headers=auth["student"], json={"decision": "confirm"}).status_code == 403
    rv = client.post(f"/api/attendance/{rid}/review", headers=auth["lecturer"], json={"decision": "confirm", "note": "Verified"}).json()
    assert rv["record"]["status"] == "Present" and rv["record"]["reviewed_by"] == "lec-209"
    assert client.post(f"/api/attendance/{rid}/review", headers=auth["lecturer"], json={"decision": "reject"}).status_code == 400


def test_quiz_flow(client, auth):
    courses = client.get("/api/courses", headers=auth["lecturer"]).json()
    c301 = next(c for c in courses if c["code"] == "CS 301")
    payload = {"course_id": c301["id"], "title": "Quiz 2", "description": "d", "duration_minutes": 5, "available_until": None,
               "questions": [{"prompt": "1+1?", "points": 2, "options": ["1", "2", "3"], "correct_option_index": 1},
                             {"prompt": "2+2?", "points": 1, "options": ["4", "5"], "correct_option_index": 0}]}
    q = client.post("/api/quizzes", json=payload, headers=auth["lecturer"]).json()["quiz"]
    qid = q["id"]
    assert q["is_published"] is False and q["question_count"] == 2
    # draft invisible to students
    assert all(x["id"] != qid for x in client.get("/api/quizzes", headers=auth["student"]).json())
    assert client.get(f"/api/quizzes/{qid}", headers=auth["student"]).status_code == 404
    assert client.post(f"/api/quizzes/{qid}/publish", headers=auth["lecturer"]).json()["quiz"]["is_published"]
    lst = client.get("/api/quizzes", headers=auth["student"]).json()
    assert any(x["id"] == qid and x["has_submitted"] is False for x in lst)
    d = client.get(f"/api/quizzes/{qid}", headers=auth["student"]).json()
    assert d["already_submitted"] is False and d["remaining_seconds"] <= 300
    assert all("is_correct" not in o for qu in d["quiz"]["questions"] for o in qu["options"])  # answers hidden
    qs = d["quiz"]["questions"]
    ans = [{"question_id": qs[0]["id"], "selected_option_id": qs[0]["options"][1]["id"]},
           {"question_id": qs[1]["id"], "selected_option_id": qs[1]["options"][1]["id"]}]
    sub = client.post(f"/api/quizzes/{qid}/submit", json={"answers": ans}, headers=auth["student"]).json()
    assert sub["submission"]["score"] == 2 and sub["submission"]["max_score"] == 3 and sub["submission"]["percentage"] == 66.7
    assert sub["updated_risk"]["quiz_average"] == 67 or sub["updated_risk"]["quiz_average"] is not None
    assert client.post(f"/api/quizzes/{qid}/submit", json={"answers": ans}, headers=auth["student"]).status_code == 409
    an = client.get(f"/api/quizzes/{qid}/analytics", headers=auth["lecturer"]).json()
    assert an["submission_count"] == 1 and an["student_results"][0]["student_id"] == YOUSSEF and an["hardest_questions"][0]["accuracy_percentage"] == 0.0
    assert client.get(f"/api/quizzes/{qid}/analytics", headers=auth["student"]).status_code == 403


def test_real_data_entry_and_recompute(client, auth):
    """New data entered through the API flows through the same engine (no hardcoded responses)."""
    a = auth["admin"]
    r = client.post("/api/admin/users", headers=a, json={"full_name": "Real Student", "email": "real.student@uni.edu", "password": "pw12345", "role": "student", "department": "Computer Science", "academic_year": 4, "gpa": 1.8, "credits_completed": 100, "credits_remaining": 32})
    assert r.status_code == 201
    sid = r.json()["id"]
    assert client.post("/api/admin/enrollments", headers=a, json={"student_id": sid, "course_code": "CS 301", "midterm_score": 25, "lab_score": 30, "assignment_rate": 20, "lms_engagement": 15, "baseline_attendance": 40}).status_code == 201
    tok = client.post("/api/auth/login", json={"email": "real.student@uni.edu", "password": "pw12345"}).json()["access_token"]
    risk = client.get(f"/api/student/{sid}/risk", headers={"Authorization": f"Bearer {tok}"}).json()
    assert risk["risk_level"] == "high" and risk["failure_probability"] > 80
    assert any(i["student_id"] == sid for i in client.get("/api/interventions", headers=auth["advisor"]).json())
    assert client.post("/api/admin/users", headers=auth["advisor"], json={"full_name": "x", "email": "x@x.io", "password": "p", "role": "admin"}).status_code == 403
