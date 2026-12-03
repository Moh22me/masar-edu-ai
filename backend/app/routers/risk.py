from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..models import Course, RiskSnapshot, User
from ..security import get_current_user
from ..services import risk as R
from .common import can_view_student

router = APIRouter(prefix="/api", tags=["risk"])


def _top_snapshot(db: Session, student_id: str):
    snaps = R.latest_snapshots(db, settings.CURRENT_TERM, student_id)
    if not snaps:
        raise HTTPException(404, f"No risk profile found for student {student_id}.")
    return max(snaps, key=lambda s: s.priority_score)


@router.get("/risk/priority-board")
def priority_board(include_low: bool = False, limit: int = Query(200, ge=1, le=1000),
                   db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    snaps = R.latest_snapshots(db, settings.CURRENT_TERM, user.id if user.role == "student" else None)
    if not include_low:
        snaps = [s for s in snaps if s.risk_level != "low"]
    snaps.sort(key=lambda s: s.priority_score, reverse=True)
    return [R.risk_item(db, s) for s in snaps[:limit]]


@router.get("/student/{student_id}/risk")
def student_risk(student_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    can_view_student(user, student_id)
    return R.risk_item(db, _top_snapshot(db, student_id))


@router.get("/student/{student_id}/insights")
def student_insights(student_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    can_view_student(user, student_id)
    top = _top_snapshot(db, student_id)
    student, course = db.get(User, student_id), db.get(Course, top.course_id)
    hist = db.scalars(select(RiskSnapshot).where(RiskSnapshot.enrollment_id == top.enrollment_id)
                      .order_by(RiskSnapshot.week_index)).all()[-8:]
    return {
        "student_id": student.id, "student_name": student.full_name, "course_code": course.code,
        "current_gpa": round(student.gpa or 0, 2), "credits_completed": student.credits_completed or 0,
        "credits_remaining": student.credits_remaining or 0, "trend": R.trend_for(db, top),
        "history": [{"week": f"W{h.week_index}", "failure_probability": round(h.failure_probability),
                     "priority_score": round(h.priority_score)} for h in hist],
        "top_shap_reasons": top.reasons,
        "assistive_notice": "Risk scores are assistive indicators, not final academic decisions. "
                            "A human advisor reviews every intervention.",
    }


@router.get("/student/{student_id}/impact")
def student_impact(student_id: str, course: str, db: Session = Depends(get_db),
                   user: User = Depends(get_current_user)):
    can_view_student(user, student_id)
    student = db.get(User, student_id)
    if not student or student.role != "student":
        raise HTTPException(404, f"Student {student_id} not found.")
    c = db.get(Course, course) or db.scalar(select(Course).where(Course.code == course))
    if not c:
        raise HTTPException(404, f"Course {course} not found.")
    return R.impact_for(db, student, c)
