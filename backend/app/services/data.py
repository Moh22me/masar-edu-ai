"""Idempotent upserts shared by the admin API, the CSV importer and the demo seeder."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import settings
from ..models import Course, Enrollment, Prerequisite, User, uid
from ..security import hash_password

ROLES = {"student", "advisor", "lecturer", "admin"}


def upsert_user(db: Session, d: dict) -> User:
    email = d["email"].strip().lower()
    if d["role"] not in ROLES:
        raise ValueError(f"Invalid role '{d['role']}'")
    u = db.scalar(select(User).where(User.email == email)) or (db.get(User, d["id"]) if d.get("id") else None)
    if u is None:
        u = User(id=d.get("id") or uid({"student": "stu", "advisor": "adv", "lecturer": "lec", "admin": "adm"}[d["role"]]),
                 email=email, password_hash="", role=d["role"], full_name=d["full_name"])
        db.add(u)
    u.full_name, u.email, u.role = d["full_name"], email, d["role"]
    for k in ("department", "title", "academic_year", "gpa", "credits_completed", "credits_remaining"):
        if d.get(k) is not None and d.get(k) != "":
            setattr(u, k, d[k])
    if d.get("password"):
        u.password_hash = hash_password(d["password"])
    db.flush()
    return u


def upsert_course(db: Session, d: dict) -> Course:
    c = db.scalar(select(Course).where(Course.code == d["code"]))
    if c is None:
        c = Course(id=d.get("id") or d["code"].lower().replace(" ", "-"), code=d["code"], name=d["name"])
        db.add(c)
    c.name = d["name"]
    c.department = d.get("department", c.department or "")
    c.is_once_a_year = bool(d.get("is_once_a_year", c.is_once_a_year))
    c.credits = int(d.get("credits") or c.credits or 3)
    if d.get("lecturer_id"):
        c.lecturer_id = d["lecturer_id"]
    db.flush()
    for pcode in d.get("prerequisite_codes") or []:
        p = db.scalar(select(Course).where(Course.code == pcode))
        if p is None:
            raise ValueError(f"Prerequisite course '{pcode}' not found (create it first).")
        if not db.scalar(select(Prerequisite).where(Prerequisite.course_id == c.id, Prerequisite.prerequisite_id == p.id)):
            db.add(Prerequisite(course_id=c.id, prerequisite_id=p.id))
    db.flush()
    return c


def upsert_enrollment(db: Session, d: dict) -> Enrollment:
    student = db.get(User, d["student_id"])
    if not student or student.role != "student":
        raise ValueError(f"Student '{d['student_id']}' not found.")
    course = db.scalar(select(Course).where(Course.code == d["course_code"]))
    if not course:
        raise ValueError(f"Course '{d['course_code']}' not found.")
    term = d.get("term") or settings.CURRENT_TERM
    e = db.scalar(select(Enrollment).where(Enrollment.student_id == student.id, Enrollment.course_id == course.id, Enrollment.term == term))
    if e is None:
        e = Enrollment(student_id=student.id, course_id=course.id, term=term)
        db.add(e)
    for k in ("midterm_score", "lab_score", "assignment_rate", "lms_engagement", "baseline_attendance"):
        if d.get(k) is not None and d.get(k) != "":
            setattr(e, k, float(d[k]))
    db.flush()
    db.refresh(e)
    return e
