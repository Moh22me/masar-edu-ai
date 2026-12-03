from collections import defaultdict

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..models import Course, Enrollment, Intervention, Prerequisite, RiskSnapshot, User, uid
from ..security import hash_password, require_roles
from ..services import risk as R
from .common import iso
from ..models import now

router = APIRouter(prefix="/api/admin", tags=["admin"])
_staff = require_roles("admin", "advisor")


def _decision(top_course: dict | None) -> dict:
    if top_course:
        t = f"Allocate extra TA review sessions for {top_course['course_code']} ({top_course['course_name']})"
        d = (f"{top_course['high_risk_students']} high-risk students and an average priority of "
             f"{top_course['avg_priority_score']} make this the most struggling course this term.")
    else:
        t, d = "No course currently shows concentrated risk", "Keep monitoring weekly risk snapshots."
    return {"title": t, "description": d,
            "expected_impact_note": "Illustrative estimate only: targeted support typically lowers failure probability for engaged students; validate with a pilot before wider rollout.",
            "is_illustrative": True}


@router.get("/university-summary")
def university_summary(term: str | None = None, db: Session = Depends(get_db),
                       user: User = Depends(require_roles("admin"))):
    terms = sorted({t for t in db.scalars(select(Enrollment.term).distinct()).all()}, reverse=True)
    if settings.CURRENT_TERM not in terms:
        terms.insert(0, settings.CURRENT_TERM)
    term = term if term in terms else settings.CURRENT_TERM
    latest = R.latest_snapshots(db, term)
    active = db.scalar(select(func.count(func.distinct(Enrollment.student_id))).where(Enrollment.term == term)) or 0

    worst: dict[str, RiskSnapshot] = {}
    for s in latest:
        if s.student_id not in worst or s.priority_score > worst[s.student_id].priority_score:
            worst[s.student_id] = s
    high = sum(1 for s in worst.values() if s.risk_level == "high")
    inter_total = db.scalar(select(func.count()).select_from(Intervention).where(Intervention.term == term)) or 0
    inter_done = db.scalar(select(func.count()).select_from(Intervention).where(Intervention.term == term, Intervention.status == "done")) or 0
    unreviewed = db.scalar(select(func.count()).select_from(Intervention).where(Intervention.term == term, Intervention.status == "pending")) or 0

    # weekly trend: distinct students per level, using each student's worst snapshot that week
    weekly: dict[int, dict[str, str]] = defaultdict(dict)
    order = {"low": 0, "medium": 1, "high": 2}
    for s in db.scalars(select(RiskSnapshot).where(RiskSnapshot.term == term)).all():
        cur = weekly[s.week_index].get(s.student_id, "low")
        if order[s.risk_level] > order[cur]:
            cur = s.risk_level
        weekly[s.week_index][s.student_id] = cur
    trend = [{"week": f"W{w}", "high_risk": sum(1 for v in m.values() if v == "high"),
              "medium_risk": sum(1 for v in m.values() if v == "medium")} for w, m in sorted(weekly.items())]

    dept: dict[str, dict[str, int]] = defaultdict(lambda: {"high": 0, "medium": 0, "low": 0})
    for sid, s in worst.items():
        dept[db.get(User, sid).department or "Unassigned"][s.risk_level] += 1
    dept_rows = [{"department": d, **v} for d, v in sorted(dept.items())]

    by_course: dict[str, list[RiskSnapshot]] = defaultdict(list)
    for s in latest:
        by_course[s.course_id].append(s)
    courses = []
    for cid, ss in by_course.items():
        c = db.get(Course, cid)
        courses.append({"course_code": c.code, "course_name": c.name,
                        "high_risk_students": sum(1 for s in ss if s.risk_level == "high"),
                        "avg_priority_score": round(sum(s.priority_score for s in ss) / len(ss))})
    courses.sort(key=lambda c: (c["high_risk_students"], c["avg_priority_score"]), reverse=True)
    courses = courses[:5]

    top = sorted(latest, key=lambda s: s.priority_score, reverse=True)[:5]
    hi = []
    for s in top:
        st, c = db.get(User, s.student_id), db.get(Course, s.course_id)
        imp = R.impact_for(db, st, c)
        cohort = f"Level {st.academic_year}" + (" · Final Year" if st.is_final_year else "")
        hi.append({
            "masked_id": "STU-" + "".join(ch for ch in st.id if ch.isdigit())[-4:].rjust(4, "0"),
            "cohort_label": cohort, "department": st.department, "course_code": c.code,
            "priority_score": round(s.priority_score), "risk_level": s.risk_level,
            "impact_reason": imp["summary"].split(";")[0],
            "recommended_decision": (f"Prioritise supervised support for {c.code} before the next assessment"
                                     if s.risk_level == "high" else f"Monitor {c.code} progress weekly"),
        })
    return {
        "term": term, "available_terms": terms,
        "kpis": {"active_students": active, "high_risk_count": high,
                 "high_risk_percentage": round(100 * high / active, 1) if active else 0.0,
                 "interventions_done_percentage": round(100 * inter_done / inter_total, 1) if inter_total else 0.0,
                 "unreviewed_cases_count": unreviewed},
        "weekly_risk_trend": trend, "department_risk_breakdown": dept_rows,
        "top_struggling_courses": courses, "high_impact_students": hi,
        "suggested_decision": _decision(courses[0] if courses else None),
        "generated_at": iso(now()),
    }


# ---- data entry endpoints (real data) -----------------------------------------------------
class UserIn(BaseModel):
    id: str | None = None
    full_name: str
    email: str
    password: str
    role: str
    department: str = ""
    title: str = ""
    academic_year: int | None = None
    gpa: float | None = None
    credits_completed: int | None = None
    credits_remaining: int | None = None


class CourseIn(BaseModel):
    id: str | None = None
    code: str
    name: str
    department: str = ""
    is_once_a_year: bool = False
    credits: int = 3
    lecturer_id: str | None = None
    prerequisite_codes: list[str] = []


class EnrollmentIn(BaseModel):
    student_id: str
    course_code: str
    term: str | None = None
    midterm_score: float | None = None
    lab_score: float | None = None
    assignment_rate: float | None = None
    lms_engagement: float | None = None
    baseline_attendance: float | None = None


@router.post("/users", status_code=201)
def create_user(body: UserIn, db: Session = Depends(get_db), user: User = Depends(require_roles("admin"))):
    from ..services.data import upsert_user
    u = upsert_user(db, body.model_dump())
    db.commit()
    return {"id": u.id, "email": u.email, "role": u.role}


@router.post("/courses", status_code=201)
def create_course(body: CourseIn, db: Session = Depends(get_db), user: User = Depends(require_roles("admin"))):
    from ..services.data import upsert_course
    c = upsert_course(db, body.model_dump())
    db.commit()
    return {"id": c.id, "code": c.code}


@router.post("/enrollments", status_code=201)
def create_enrollment(body: EnrollmentIn, db: Session = Depends(get_db), user: User = Depends(require_roles("admin"))):
    from ..services.data import upsert_enrollment
    try:
        e = upsert_enrollment(db, body.model_dump())
    except ValueError as ex:
        raise HTTPException(400, str(ex))
    R.snapshot_enrollment(db, e)
    db.commit()
    return {"id": e.id}


@router.post("/recompute-risk")
def recompute(term: str | None = None, db: Session = Depends(get_db), user: User = Depends(require_roles("admin"))):
    return {"recomputed": R.recompute_all(db, term)}
