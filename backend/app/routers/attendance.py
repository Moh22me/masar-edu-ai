import math
import time

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..models import AttendanceRecord, AttendanceSession, Course, Enrollment, User, now
from ..security import get_current_user, require_roles, sign
from ..services import risk as R
from .common import iso, is_enrolled, owns_course

router = APIRouter(prefix="/api", tags=["attendance"])


def course_item(db: Session, c: Course) -> dict:
    n = db.scalar(select(func.count()).select_from(Enrollment).where(Enrollment.course_id == c.id, Enrollment.term == settings.CURRENT_TERM)) or 0
    return {"id": c.id, "code": c.code, "name": c.name, "department": c.department,
            "is_once_a_year": c.is_once_a_year, "enrolled_count": n}


@router.get("/courses")
def list_courses(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    q = select(Course).order_by(Course.code)
    if user.role == "lecturer":
        q = q.where(Course.lecturer_id == user.id)
    elif user.role == "student":
        q = q.join(Enrollment, Enrollment.course_id == Course.id).where(
            Enrollment.student_id == user.id, Enrollment.term == settings.CURRENT_TERM)
    return [course_item(db, c) for c in db.scalars(q).all()]


def haversine(lat1, lon1, lat2, lon2) -> float:
    r = 6371000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def make_token(s: AttendanceSession) -> tuple[str, int, int]:
    interval = s.qr_interval_seconds
    t = int(time.time())
    slot = t // interval
    exp = (slot + 1) * interval + 5
    nonce = format(slot, "x")
    body = f"{s.id}.{exp}.{nonce}"
    return f"masar-qr.{body}.{sign(body)}", exp, exp - t


def parse_token(token: str) -> str:
    parts = token.strip().split(".")
    if len(parts) != 5 or parts[0] != "masar-qr":
        raise HTTPException(400, "Invalid QR token.")
    _, sid, exp, nonce, sig = parts
    if sign(f"{sid}.{exp}.{nonce}") != sig:
        raise HTTPException(400, "Invalid QR token.")
    if not exp.isdigit() or int(exp) < time.time():
        raise HTTPException(400, "QR token has expired. Please scan the latest QR code.")
    return sid


def rec_payload(r: AttendanceRecord) -> dict:
    return {"id": r.id, "session_id": r.session_id, "student_id": r.student_id, "student_name": r.student.full_name,
            "student_email": r.student.email, "course_id": r.course_id, "course_code": r.course.code,
            "course_name": r.course.name, "status": r.status,
            "distance_meters": None if r.distance_meters is None else round(r.distance_meters, 1),
            "location_permission": r.location_permission, "review_note": r.review_note,
            "reviewed_by": r.reviewed_by, "reviewed_at": iso(r.reviewed_at), "scanned_at": iso(r.scanned_at)}


def session_payload(db: Session, s: AttendanceSession) -> dict:
    counts = dict(db.execute(select(AttendanceRecord.status, func.count()).where(AttendanceRecord.session_id == s.id)
                             .group_by(AttendanceRecord.status)).all())
    return {"id": s.id, "course_id": s.course_id, "course_code": s.course.code, "course_name": s.course.name,
            "lecturer_id": s.lecturer_id, "center_lat": s.center_lat, "center_lng": s.center_lng,
            "radius_meters": s.radius_meters, "qr_interval_seconds": s.qr_interval_seconds, "status": s.status,
            "created_at": iso(s.created_at), "closed_at": iso(s.closed_at),
            "present_count": counts.get("Present", 0), "provisional_count": counts.get("Provisional", 0),
            "absent_count": counts.get("Absent", 0)}


def qr_response(db: Session, s: AttendanceSession) -> dict:
    recs = db.scalars(select(AttendanceRecord).where(AttendanceRecord.session_id == s.id)
                      .order_by(AttendanceRecord.scanned_at.desc())).all()
    payload = [rec_payload(r) for r in recs]
    if s.status == "active":
        token, exp, ttl = make_token(s)
    else:
        token, exp, ttl = None, None, 0
    return {"session": session_payload(db, s), "qr_token": token, "expires_at": exp, "ttl_seconds": ttl,
            "records": payload, "provisional_records": [r for r in payload if r["status"] == "Provisional"]}


def _session(db: Session, sid: str, user: User) -> AttendanceSession:
    s = db.get(AttendanceSession, sid)
    if not s:
        raise HTTPException(404, "Attendance session not found.")
    if not owns_course(user, s.course):
        raise HTTPException(403, "Only the course lecturer can manage this session.")
    return s


class CreateSessionIn(BaseModel):
    course_id: str
    center_lat: float
    center_lng: float
    radius_meters: float
    qr_interval_seconds: int


@router.post("/attendance/session")
def create_session(body: CreateSessionIn, db: Session = Depends(get_db),
                   user: User = Depends(require_roles("lecturer", "admin"))):
    if not 50 <= body.radius_meters <= 80:
        raise HTTPException(422, "Geofence radius must be between 50 and 80 meters.")
    if not 10 <= body.qr_interval_seconds <= 20:
        raise HTTPException(422, "QR refresh interval must be between 10 and 20 seconds.")
    if not (-90 <= body.center_lat <= 90 and -180 <= body.center_lng <= 180):
        raise HTTPException(422, "Invalid geofence coordinates.")
    course = db.get(Course, body.course_id)
    if not course:
        raise HTTPException(404, "Course not found.")
    if not owns_course(user, course):
        raise HTTPException(403, "You are not the lecturer of this course.")
    s = AttendanceSession(course_id=course.id, lecturer_id=user.id, term=settings.CURRENT_TERM,
                          center_lat=body.center_lat, center_lng=body.center_lng, radius_meters=body.radius_meters,
                          qr_interval_seconds=body.qr_interval_seconds)
    db.add(s)
    db.commit()
    db.refresh(s)
    return qr_response(db, s)


@router.get("/attendance/sessions")
def overview(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    q = select(AttendanceSession).order_by(AttendanceSession.created_at.desc()).limit(100)
    if user.role == "lecturer":
        q = q.join(Course, Course.id == AttendanceSession.course_id).where(Course.lecturer_id == user.id)
    elif user.role == "student":
        q = q.where(AttendanceSession.course_id.in_(
            select(Enrollment.course_id).where(Enrollment.student_id == user.id, Enrollment.term == settings.CURRENT_TERM)))
    sessions = [session_payload(db, s) for s in db.scalars(q).all()]
    mine = []
    if user.role == "student":
        mine = [rec_payload(r) for r in db.scalars(select(AttendanceRecord).where(AttendanceRecord.student_id == user.id)
                                                   .order_by(AttendanceRecord.scanned_at.desc())).all()]
    return {"sessions": sessions, "my_records": mine}


@router.get("/attendance/session/{sid}/qr")
def get_qr(sid: str, db: Session = Depends(get_db), user: User = Depends(require_roles("lecturer", "admin"))):
    return qr_response(db, _session(db, sid, user))


@router.post("/attendance/session/{sid}/close")
def close_session(sid: str, db: Session = Depends(get_db), user: User = Depends(require_roles("lecturer", "admin"))):
    s = _session(db, sid, user)
    if s.status == "active":
        s.status, s.closed_at = "closed", now()
        have = set(db.scalars(select(AttendanceRecord.student_id).where(AttendanceRecord.session_id == s.id)).all())
        enrolled = db.scalars(select(Enrollment.student_id).where(Enrollment.course_id == s.course_id, Enrollment.term == s.term)).all()
        for stu in enrolled:
            if stu not in have:
                db.add(AttendanceRecord(session_id=s.id, student_id=stu, course_id=s.course_id, status="Absent",
                                        location_permission="unavailable", scanned_at=s.closed_at))
        db.flush()
        for stu in enrolled:
            R.recompute_student_course(db, stu, s.course_id)
        db.commit()
    return qr_response(db, s)


class ScanIn(BaseModel):
    qr_token: str
    latitude: float | None = None
    longitude: float | None = None
    location_permission: str = "unavailable"


@router.post("/attendance/scan")
def scan(body: ScanIn, db: Session = Depends(get_db), user: User = Depends(require_roles("student"))):
    if body.location_permission not in ("granted", "denied", "unavailable"):
        raise HTTPException(422, "Invalid location_permission value.")
    sid = parse_token(body.qr_token)
    s = db.get(AttendanceSession, sid)
    if not s or s.status != "active":
        raise HTTPException(400, "This attendance session is closed or does not exist.")
    if not is_enrolled(db, user.id, s.course_id):
        raise HTTPException(403, "You are not enrolled in this course.")
    if db.scalar(select(AttendanceRecord.id).where(AttendanceRecord.session_id == sid, AttendanceRecord.student_id == user.id)):
        raise HTTPException(409, "Your attendance for this session is already recorded.")
    dist, status = None, "Provisional"
    msg = "Marked Provisional: location permission denied or unavailable."
    if body.location_permission == "granted" and body.latitude is not None and body.longitude is not None:
        dist = round(haversine(s.center_lat, s.center_lng, body.latitude, body.longitude), 1)
        if dist <= s.radius_meters:
            status, msg = "Present", f"Checked in within {s.radius_meters:g}m geofence ({dist:g}m away)."
        else:
            msg = f"Marked Provisional: distance {dist:g}m exceeds {s.radius_meters:g}m limit."
    rec = AttendanceRecord(session_id=sid, student_id=user.id, course_id=s.course_id, status=status,
                           distance_meters=dist, location_permission=body.location_permission)
    db.add(rec)
    db.flush()
    snap = R.recompute_student_course(db, user.id, s.course_id)
    db.commit()
    return {"record": rec_payload(rec), "message": msg, "radius_meters": s.radius_meters,
            "updated_risk": R.update_snapshot_payload(snap, user.id, s.course_id)}


class ReviewIn(BaseModel):
    decision: str
    note: str | None = None


@router.post("/attendance/{rid}/review")
def review(rid: str, body: ReviewIn, db: Session = Depends(get_db), user: User = Depends(require_roles("lecturer", "admin"))):
    r = db.get(AttendanceRecord, rid)
    if not r:
        raise HTTPException(404, "Attendance record not found.")
    if not owns_course(user, r.course):
        raise HTTPException(403, "Only the course lecturer can review this record.")
    if body.decision not in ("confirm", "reject"):
        raise HTTPException(422, "decision must be 'confirm' or 'reject'.")
    if r.status != "Provisional":
        raise HTTPException(400, "Only Provisional attendance records can be reviewed.")
    r.status = "Present" if body.decision == "confirm" else "Absent"
    r.review_note, r.reviewed_by, r.reviewed_at = body.note, user.id, now()
    db.flush()
    snap = R.recompute_student_course(db, r.student_id, r.course_id)
    db.commit()
    return {"record": rec_payload(r), "message": f"Provisional record marked as {r.status}.",
            "updated_risk": R.update_snapshot_payload(snap, r.student_id, r.course_id)}
