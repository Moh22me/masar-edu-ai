"""Risk engine: failure probability (explainable logistic model), academic impact, priority.

Everything is computed from database rows (enrollment signals, QR attendance, quiz results,
GPA, prerequisite graph). No demographic attribute is ever used.
The logistic model is linear in the logit space, so each feature's contribution
(weight * normalized deviation from a healthy reference) is its exact SHAP value.
"""
import math
from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..config import settings
from ..models import (AttendanceRecord, AttendanceSession, Course, Enrollment, Intervention,
                      AuditLog, Prerequisite, QuizSubmission, Quiz, RiskSnapshot, User, now)

HIGH_THRESHOLD = 75.0
MEDIUM_THRESHOLD = 45.0
PRIORITY_EXP_PROB = 0.25
PRIORITY_EXP_IMPACT = 0.75
INTERCEPT = -1.8
WEIGHT_SCALE = 0.7

# feature: (label, reference "healthy" value, scale, weight, template for explanation)
FEATURES = {
    "midterm_score": ("Midterm Score", 70.0, 20.0, 1.0, "Midterm score is {v:.0f}% (healthy reference ~70%)."),
    "lab_score": ("Lab & Practical Scores", 70.0, 20.0, 0.7, "Lab/practical average is {v:.0f}% (healthy reference ~70%)."),
    "assignment_rate": ("Assignment Submission Rate", 85.0, 25.0, 0.8, "Only {v:.0f}% of assignments were submitted on time (healthy reference ~85%)."),
    "lms_engagement": ("LMS Weekly Engagement", 65.0, 25.0, 0.5, "LMS activity is at {v:.0f}% of the expected weekly level."),
    "attendance_rate": ("Class Attendance", 80.0, 20.0, 0.6, "Attendance is {v:.0f}% (expected at least ~80%)."),
    "quiz_average": ("Quiz Average", 65.0, 20.0, 0.6, "Quiz average is {v:.0f}% (healthy reference ~65%)."),
    "prior_gpa": ("Cumulative GPA", 2.7, 0.7, 0.5, "Cumulative GPA is {v:.2f} on a 4.0 scale."),
}
POSITIVE_TEMPLATES = {
    "midterm_score": "Midterm score of {v:.0f}% is above the healthy reference.",
    "lab_score": "Lab/practical average of {v:.0f}% is above the healthy reference.",
    "assignment_rate": "Assignments are submitted reliably ({v:.0f}%).",
    "lms_engagement": "LMS engagement ({v:.0f}%) is above the expected level.",
    "attendance_rate": "Attendance of {v:.0f}% is healthy.",
    "quiz_average": "Quiz average of {v:.0f}% is above the healthy reference.",
    "prior_gpa": "A cumulative GPA of {v:.2f} shows strong recovery potential.",
}


def current_week_index(today: datetime | None = None) -> int:
    today = today or datetime.now(timezone.utc)
    days = (today.date() - settings.TERM_START_DATE).days
    return max(1, min(16, days // 7 + 1))


def level_for(priority: float) -> str:
    if priority >= HIGH_THRESHOLD:
        return "high"
    if priority >= MEDIUM_THRESHOLD:
        return "medium"
    return "low"


def priority_for(prob: float, impact: float) -> float:
    # Weighted geometric blend: needs BOTH a real chance of failing and a real impact to rank high.
    p, i = max(prob, 0.0) / 100.0, max(impact, 0.0) / 100.0
    return round(100.0 * (p ** PRIORITY_EXP_PROB) * (i ** PRIORITY_EXP_IMPACT), 1)


def score_features(feats: dict[str, float | None]) -> tuple[float, list[dict]]:
    logit = INTERCEPT
    contribs: list[tuple[str, float, float]] = []
    for key, (label, ref, scale, w, _t) in FEATURES.items():
        v = feats.get(key)
        if v is None:
            continue
        c = WEIGHT_SCALE * w * (ref - v) / scale
        c = max(-1.5, min(2.5, c))
        logit += c
        contribs.append((key, c, v))
    prob = 100.0 / (1.0 + math.exp(-logit))
    contribs.sort(key=lambda x: abs(x[1]), reverse=True)
    reasons = []
    for key, c, v in contribs[:3]:
        if abs(c) < 0.02:
            continue
        label = FEATURES[key][0]
        inc = c > 0
        tmpl = FEATURES[key][4] if inc else POSITIVE_TEMPLATES[key]
        reasons.append({
            "feature": key,
            "label": label if inc else f"Strong {label}",
            "impact_direction": "increases_risk" if inc else "reduces_risk",
            "weight": round(c, 2),
            "plain_explanation": tmpl.format(v=v),
        })
    return round(prob, 1), reasons


def blocked_courses(db: Session, course_id: str) -> list[str]:
    rows = db.execute(
        select(Course.code, Course.name)
        .join(Prerequisite, Prerequisite.course_id == Course.id)
        .where(Prerequisite.prerequisite_id == course_id)
        .order_by(Course.code)
    ).all()
    return [f"{code} - {name}" for code, name in rows]


def impact_for(db: Session, student: User, course: Course) -> dict:
    blocked = blocked_courses(db, course.id)
    final = student.is_final_year
    mult = 1.45 if final else 1.0
    raw = 20 + (25 if course.is_once_a_year else 0) + 12 * min(len(blocked), 3)
    score = float(min(100, round(raw * mult)))
    if blocked and (course.is_once_a_year or final):
        delay = 2 if course.is_once_a_year else 1
    elif blocked or course.is_once_a_year:
        delay = 1
    else:
        delay = 0
    parts = []
    if course.is_once_a_year:
        parts.append("offered only once per academic year")
    if blocked:
        parts.append(f"a prerequisite for {len(blocked)} course(s)")
    if final:
        parts.append("the student is in the final year")
    summary = (
        f"{course.code} is " + (", ".join(parts) if parts else "offered every semester with no dependent courses")
        + (f"; failing could delay graduation by about {delay} semester(s)." if delay else "; failing has limited graduation impact.")
    )
    return {
        "course_id": course.id, "course_code": course.code, "course_name": course.name,
        "impact_score": score, "is_once_a_year": course.is_once_a_year,
        "is_final_year_student": final, "final_year_multiplier": mult,
        "blocked_courses": blocked, "expected_delay_semesters": delay, "summary": summary,
    }


def attendance_rate(db: Session, student_id: str, course_id: str, term: str) -> float | None:
    sessions = db.scalar(
        select(func.count()).select_from(AttendanceSession)
        .where(AttendanceSession.course_id == course_id, AttendanceSession.term == term,
               AttendanceSession.status == "closed"))
    open_or_closed = db.scalar(
        select(func.count()).select_from(AttendanceSession)
        .where(AttendanceSession.course_id == course_id, AttendanceSession.term == term))
    if not open_or_closed:
        return None
    rows = db.execute(
        select(AttendanceRecord.status).join(AttendanceSession, AttendanceSession.id == AttendanceRecord.session_id)
        .where(AttendanceRecord.student_id == student_id, AttendanceSession.course_id == course_id,
               AttendanceSession.term == term)).scalars().all()
    # Present = 1, Provisional = 0.5 (awaiting review), Absent = 0; denominator = sessions held
    pts = sum(1.0 if s == "Present" else 0.5 if s == "Provisional" else 0.0 for s in rows)
    return round(100.0 * pts / open_or_closed, 1)


def quiz_average(db: Session, student_id: str, course_id: str) -> float | None:
    v = db.scalar(
        select(func.avg(QuizSubmission.percentage)).join(Quiz, Quiz.id == QuizSubmission.quiz_id)
        .where(QuizSubmission.student_id == student_id, Quiz.course_id == course_id))
    return None if v is None else round(float(v), 1)


def features_for(db: Session, enr: Enrollment) -> dict[str, float | None]:
    att = attendance_rate(db, enr.student_id, enr.course_id, enr.term)
    if att is None:
        att = enr.baseline_attendance
    return {
        "midterm_score": enr.midterm_score, "lab_score": enr.lab_score,
        "assignment_rate": enr.assignment_rate, "lms_engagement": enr.lms_engagement,
        "attendance_rate": att, "quiz_average": quiz_average(db, enr.student_id, enr.course_id),
        "prior_gpa": enr.student.gpa,
    }


def snapshot_enrollment(db: Session, enr: Enrollment, week_index: int | None = None,
                        feats: dict | None = None, captured_at: datetime | None = None,
                        sync: bool = True) -> RiskSnapshot:
    week = week_index or current_week_index()
    feats = feats if feats is not None else features_for(db, enr)
    prob, reasons = score_features(feats)
    imp = impact_for(db, enr.student, enr.course)["impact_score"]
    pr = priority_for(prob, imp)
    snap = db.scalar(select(RiskSnapshot).where(RiskSnapshot.enrollment_id == enr.id, RiskSnapshot.week_index == week))
    if snap is None:
        snap = RiskSnapshot(enrollment_id=enr.id, student_id=enr.student_id, course_id=enr.course_id,
                            term=enr.term, week_index=week)
        db.add(snap)
    snap.failure_probability, snap.impact_score, snap.priority_score = prob, imp, pr
    snap.risk_level, snap.reasons = level_for(pr), reasons
    snap.attendance_rate, snap.quiz_average = feats.get("attendance_rate"), feats.get("quiz_average")
    snap.captured_at = captured_at or now()
    db.flush()
    if sync and enr.term == settings.CURRENT_TERM:
        sync_intervention(db, snap)
    return snap


def recompute_all(db: Session, term: str | None = None) -> int:
    term = term or settings.CURRENT_TERM
    n = 0
    for enr in db.scalars(select(Enrollment).where(Enrollment.term == term)).all():
        snapshot_enrollment(db, enr)
        n += 1
    db.commit()
    return n


def recompute_student_course(db: Session, student_id: str, course_id: str) -> RiskSnapshot | None:
    enr = db.scalar(select(Enrollment).where(Enrollment.student_id == student_id, Enrollment.course_id == course_id,
                                             Enrollment.term == settings.CURRENT_TERM))
    if not enr:
        return None
    return snapshot_enrollment(db, enr)


def latest_snapshots(db: Session, term: str, student_id: str | None = None) -> list[RiskSnapshot]:
    q = select(RiskSnapshot).where(RiskSnapshot.term == term)
    if student_id:
        q = q.where(RiskSnapshot.student_id == student_id)
    latest: dict[str, RiskSnapshot] = {}
    for s in db.scalars(q.order_by(RiskSnapshot.week_index, RiskSnapshot.id)).all():
        latest[s.enrollment_id] = s
    return list(latest.values())


def trend_for(db: Session, snap: RiskSnapshot) -> str:
    # compare with the snapshot from ~3 weeks earlier (or the earliest one available)
    prev = db.scalar(select(RiskSnapshot).where(RiskSnapshot.enrollment_id == snap.enrollment_id,
                                                RiskSnapshot.week_index <= snap.week_index - 3)
                     .order_by(RiskSnapshot.week_index.desc()).limit(1))
    if prev is None:
        prev = db.scalar(select(RiskSnapshot).where(RiskSnapshot.enrollment_id == snap.enrollment_id,
                                                    RiskSnapshot.week_index < snap.week_index)
                         .order_by(RiskSnapshot.week_index.asc()).limit(1))
    if prev is None:
        return "stable"
    d = snap.priority_score - prev.priority_score
    return "worsening" if d > 3 else "improving" if d < -3 else "stable"


def why_it_matters(snap: RiskSnapshot, imp: dict) -> str:
    return (f"{imp['summary']} Failure probability {snap.failure_probability:.0f}% combined with academic impact "
            f"{snap.impact_score:.0f} gives a priority of {snap.priority_score:.0f}.")


def risk_item(db: Session, snap: RiskSnapshot) -> dict:
    student, course = db.get(User, snap.student_id), db.get(Course, snap.course_id)
    imp = impact_for(db, student, course)
    return {
        "student_id": student.id, "student_name": student.full_name,
        "academic_year": student.academic_year or 1, "is_final_year": student.is_final_year,
        "department": student.department, "course_id": course.id, "course_code": course.code,
        "course_name": course.name, "failure_probability": round(snap.failure_probability),
        "impact_score": round(snap.impact_score), "priority_score": round(snap.priority_score),
        "risk_level": snap.risk_level, "trend": trend_for(db, snap),
        "why_it_matters": why_it_matters(snap, imp), "is_once_a_year": course.is_once_a_year,
        "top_shap_reasons": snap.reasons, "last_updated": snap.captured_at.isoformat() + "Z",
    }


def update_snapshot_payload(snap: RiskSnapshot | None, student_id: str, course_id: str) -> dict | None:
    if snap is None:
        return None
    return {
        "student_id": student_id, "course_id": course_id, "risk_score": round(snap.priority_score),
        "failure_probability": round(snap.failure_probability), "risk_level": snap.risk_level,
        "attendance_rate": round(snap.attendance_rate or 0), "quiz_average": None if snap.quiz_average is None else round(snap.quiz_average),
        "last_updated": snap.captured_at.isoformat() + "Z",
    }


# ---- interventions -------------------------------------------------------------------------
def recommended_action(snap: RiskSnapshot, course: Course) -> str:
    top = next((r for r in snap.reasons if r["impact_direction"] == "increases_risk"), None)
    base = {
        "midterm_score": f"Schedule a one-to-one review of the midterm material for {course.code}.",
        "lab_score": f"Arrange extra lab practice sessions with the TA for {course.code}.",
        "assignment_rate": f"Meet the student to agree a catch-up plan for missed {course.code} assignments.",
        "lms_engagement": f"Send a guided study plan and reconnect the student with {course.code} LMS resources.",
        "attendance_rate": f"Contact the student about missed {course.code} classes and agree an attendance plan.",
        "quiz_average": f"Offer targeted practice quizzes and tutoring for {course.code}.",
        "prior_gpa": f"Review the student's overall study load and consider a lighter course plan.",
    }
    return base.get(top["feature"] if top else "", f"Advisor check-in about progress in {course.code}.")


def sync_intervention(db: Session, snap: RiskSnapshot) -> Intervention | None:
    if snap.priority_score < MEDIUM_THRESHOLD:
        return None
    existing = db.scalars(select(Intervention).where(
        Intervention.student_id == snap.student_id, Intervention.course_id == snap.course_id,
        Intervention.term == snap.term)).all()
    if any(i.status in ("pending", "approved") for i in existing):
        return None
    if any((now() - i.created_at).days < 14 for i in existing):
        return None
    course = db.get(Course, snap.course_id)
    inter = Intervention(
        student_id=snap.student_id, course_id=snap.course_id, term=snap.term,
        priority_score=snap.priority_score, risk_level=snap.risk_level,
        urgency="immediate_48h" if snap.risk_level == "high" else "within_1_week",
        recommended_action=recommended_action(snap, course), risk_before=snap.priority_score)
    inter.audit.append(AuditLog(action="created", actor_name="Masar Risk Engine", actor_role="system",
                                note=f"Auto-created: priority {snap.priority_score:.0f} ({snap.risk_level})."))
    db.add(inter)
    db.flush()
    return inter
