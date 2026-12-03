from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import AuditLog, Intervention, User, now
from ..security import get_current_user, require_roles
from ..services import risk as R
from .common import iso

router = APIRouter(prefix="/api/interventions", tags=["interventions"])


def case(i: Intervention) -> dict:
    return {
        "id": i.id, "student_id": i.student_id, "student_name": i.student.full_name,
        "course_code": i.course.code, "course_name": i.course.name,
        "priority_score": round(i.priority_score), "risk_level": i.risk_level, "urgency": i.urgency,
        "recommended_action": i.recommended_action, "status": i.status,
        "student_notified": i.student_notified, "risk_before": round(i.risk_before),
        "risk_after": None if i.risk_after is None else round(i.risk_after),
        "rejection_reason": i.rejection_reason,
        "audit_log": [{"id": a.id, "action": a.action, "actor_name": a.actor_name, "actor_role": a.actor_role,
                       "timestamp": iso(a.timestamp), "note": a.note} for a in i.audit],
        "created_at": iso(i.created_at), "updated_at": iso(i.updated_at),
    }


def _get(db: Session, iid: str) -> Intervention:
    i = db.get(Intervention, iid)
    if not i:
        raise HTTPException(404, f"Intervention {iid} not found.")
    return i


def _log(i: Intervention, action: str, user: User, note: str | None):
    i.audit.append(AuditLog(action=action, actor_name=user.full_name, actor_role=user.role, note=note))
    i.updated_at = now()


@router.get("")
def list_interventions(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    q = select(Intervention)
    if user.role == "student":
        q = q.where(Intervention.student_id == user.id)
    items = db.scalars(q.order_by(Intervention.priority_score.desc(), Intervention.created_at.desc())).all()
    return [case(i) for i in items]


class ApproveIn(BaseModel):
    advisor_note: str | None = None


class RejectIn(BaseModel):
    reason: str


@router.post("/{iid}/approve")
def approve(iid: str, body: ApproveIn | None = None, db: Session = Depends(get_db),
            user: User = Depends(require_roles("advisor", "admin"))):
    i = _get(db, iid)
    if i.status != "pending":
        raise HTTPException(409, f"Only pending interventions can be approved (current status: {i.status}).")
    i.status, i.student_notified = "approved", True
    _log(i, "approved", user, (body.advisor_note.strip() if body and body.advisor_note else None) or "Approved by academic advisor.")
    db.commit()
    return {"intervention": case(i), "message": "Intervention approved and logged to audit trail."}


@router.post("/{iid}/reject")
def reject(iid: str, body: RejectIn, db: Session = Depends(get_db),
           user: User = Depends(require_roles("advisor", "admin"))):
    reason = body.reason.strip()
    if not reason:
        raise HTTPException(400, "A written rejection reason is required.")
    i = _get(db, iid)
    if i.status != "pending":
        raise HTTPException(409, f"Only pending interventions can be rejected (current status: {i.status}).")
    i.status, i.rejection_reason, i.student_notified = "rejected", reason, False
    _log(i, "rejected", user, reason)
    db.commit()
    return {"intervention": case(i), "message": "Intervention rejected with recorded reason."}


@router.post("/{iid}/follow-up")
def follow_up(iid: str, db: Session = Depends(get_db), user: User = Depends(require_roles("advisor", "admin"))):
    i = _get(db, iid)
    if i.status != "approved":
        raise HTTPException(409, "Follow-up can only be recorded for approved interventions.")
    snap = R.recompute_student_course(db, i.student_id, i.course_id)
    after = snap.priority_score if snap else i.risk_before
    i.risk_after, i.status = after, "done"
    _log(i, "follow_up_checked", user,
         f"Follow-up check recorded updated priority score ({round(i.risk_before)} -> {round(after)}).")
    _log(i, "marked_done", user, "Intervention marked done after follow-up.")
    db.commit()
    return {"intervention": case(i), "message": "Follow-up recorded and intervention marked done."}
