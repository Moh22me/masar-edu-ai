from datetime import datetime

from fastapi import HTTPException
from sqlalchemy.orm import Session

from ..models import Course, Enrollment, User
from ..config import settings
from sqlalchemy import select


def iso(dt: datetime | None) -> str | None:
    return None if dt is None else dt.isoformat() + "Z"


def user_payload(u: User) -> dict:
    return {"id": u.id, "full_name": u.full_name, "email": u.email, "role": u.role,
            "department": u.department, "title": u.title}


def can_view_student(user: User, student_id: str) -> None:
    if user.role == "student" and user.id != student_id:
        raise HTTPException(403, "Students can only access their own academic data.")


def is_enrolled(db: Session, student_id: str, course_id: str) -> bool:
    return db.scalar(select(Enrollment.id).where(Enrollment.student_id == student_id, Enrollment.course_id == course_id,
                                                 Enrollment.term == settings.CURRENT_TERM)) is not None


def owns_course(user: User, course: Course) -> bool:
    return user.role == "admin" or (user.role == "lecturer" and course.lecturer_id == user.id)
