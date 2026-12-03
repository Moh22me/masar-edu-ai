"""Database schema. No demographic attributes (gender, nationality...) are stored or used."""
import uuid
from datetime import datetime, timezone

from sqlalchemy import (JSON, Boolean, DateTime, Float, ForeignKey, Integer, String, Text,
                        UniqueConstraint)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


def uid(prefix: str) -> str:
    return f"{prefix}-{uuid.uuid4().hex[:10]}"


def now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


class User(Base):
    __tablename__ = "users"
    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    full_name: Mapped[str] = mapped_column(String(200))
    email: Mapped[str] = mapped_column(String(200), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(300))
    role: Mapped[str] = mapped_column(String(20), index=True)  # student|advisor|lecturer|admin
    department: Mapped[str] = mapped_column(String(120), default="")
    title: Mapped[str] = mapped_column(String(200), default="")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    # student-only academic fields
    academic_year: Mapped[int | None] = mapped_column(Integer, nullable=True)
    gpa: Mapped[float | None] = mapped_column(Float, nullable=True)
    credits_completed: Mapped[int | None] = mapped_column(Integer, nullable=True)
    credits_remaining: Mapped[int | None] = mapped_column(Integer, nullable=True)

    @property
    def is_final_year(self) -> bool:
        return bool(self.academic_year and self.academic_year >= 4)


class Course(Base):
    __tablename__ = "courses"
    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    code: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(200))
    department: Mapped[str] = mapped_column(String(120), default="")
    is_once_a_year: Mapped[bool] = mapped_column(Boolean, default=False)
    credits: Mapped[int] = mapped_column(Integer, default=3)
    lecturer_id: Mapped[str | None] = mapped_column(ForeignKey("users.id"), nullable=True)


class Prerequisite(Base):
    """`prerequisite_id` must be passed before `course_id` can be taken (i.e. it blocks course_id)."""
    __tablename__ = "prerequisites"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    course_id: Mapped[str] = mapped_column(ForeignKey("courses.id"))
    prerequisite_id: Mapped[str] = mapped_column(ForeignKey("courses.id"))
    __table_args__ = (UniqueConstraint("course_id", "prerequisite_id"),)


class Enrollment(Base):
    """A student in a course for a term, with the academic signals the risk model uses (0-100 scales)."""
    __tablename__ = "enrollments"
    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: uid("enr"))
    student_id: Mapped[str] = mapped_column(ForeignKey("users.id"), index=True)
    course_id: Mapped[str] = mapped_column(ForeignKey("courses.id"), index=True)
    term: Mapped[str] = mapped_column(String(40), index=True)
    midterm_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    lab_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    assignment_rate: Mapped[float | None] = mapped_column(Float, nullable=True)
    lms_engagement: Mapped[float | None] = mapped_column(Float, nullable=True)
    baseline_attendance: Mapped[float | None] = mapped_column(Float, nullable=True)  # used until QR attendance exists
    student: Mapped[User] = relationship(foreign_keys=[student_id])
    course: Mapped[Course] = relationship(foreign_keys=[course_id])
    __table_args__ = (UniqueConstraint("student_id", "course_id", "term"),)


class RiskSnapshot(Base):
    __tablename__ = "risk_snapshots"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    enrollment_id: Mapped[str] = mapped_column(ForeignKey("enrollments.id"), index=True)
    student_id: Mapped[str] = mapped_column(String(64), index=True)
    course_id: Mapped[str] = mapped_column(String(64), index=True)
    term: Mapped[str] = mapped_column(String(40), index=True)
    week_index: Mapped[int] = mapped_column(Integer)
    failure_probability: Mapped[float] = mapped_column(Float)
    impact_score: Mapped[float] = mapped_column(Float)
    priority_score: Mapped[float] = mapped_column(Float)
    risk_level: Mapped[str] = mapped_column(String(10))
    reasons: Mapped[list] = mapped_column(JSON, default=list)
    attendance_rate: Mapped[float | None] = mapped_column(Float, nullable=True)
    quiz_average: Mapped[float | None] = mapped_column(Float, nullable=True)
    captured_at: Mapped[datetime] = mapped_column(DateTime, default=now)
    __table_args__ = (UniqueConstraint("enrollment_id", "week_index"),)


class Intervention(Base):
    __tablename__ = "interventions"
    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: uid("int"))
    student_id: Mapped[str] = mapped_column(ForeignKey("users.id"), index=True)
    course_id: Mapped[str] = mapped_column(ForeignKey("courses.id"))
    term: Mapped[str] = mapped_column(String(40))
    priority_score: Mapped[float] = mapped_column(Float)
    risk_level: Mapped[str] = mapped_column(String(10))
    urgency: Mapped[str] = mapped_column(String(20))
    recommended_action: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(20), default="pending", index=True)
    student_notified: Mapped[bool] = mapped_column(Boolean, default=False)
    risk_before: Mapped[float] = mapped_column(Float)
    risk_after: Mapped[float | None] = mapped_column(Float, nullable=True)
    rejection_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=now)
    student: Mapped[User] = relationship(foreign_keys=[student_id])
    course: Mapped[Course] = relationship(foreign_keys=[course_id])
    audit: Mapped[list["AuditLog"]] = relationship(order_by="AuditLog.timestamp", cascade="all, delete-orphan")


class AuditLog(Base):
    __tablename__ = "audit_logs"
    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: uid("aud"))
    intervention_id: Mapped[str] = mapped_column(ForeignKey("interventions.id"), index=True)
    action: Mapped[str] = mapped_column(String(30))
    actor_name: Mapped[str] = mapped_column(String(200))
    actor_role: Mapped[str] = mapped_column(String(20))
    timestamp: Mapped[datetime] = mapped_column(DateTime, default=now)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)


class KnowledgeChunk(Base):
    """Passages of university regulations / study plans used by the advisor (RAG)."""
    __tablename__ = "knowledge_chunks"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    document_title: Mapped[str] = mapped_column(String(300))
    page_number: Mapped[int] = mapped_column(Integer, default=1)
    section: Mapped[str | None] = mapped_column(String(300), nullable=True)
    text: Mapped[str] = mapped_column(Text)


class AttendanceSession(Base):
    __tablename__ = "attendance_sessions"
    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: uid("att-ses"))
    course_id: Mapped[str] = mapped_column(ForeignKey("courses.id"), index=True)
    lecturer_id: Mapped[str] = mapped_column(ForeignKey("users.id"))
    term: Mapped[str] = mapped_column(String(40))
    center_lat: Mapped[float] = mapped_column(Float)
    center_lng: Mapped[float] = mapped_column(Float)
    radius_meters: Mapped[float] = mapped_column(Float)
    qr_interval_seconds: Mapped[int] = mapped_column(Integer)
    status: Mapped[str] = mapped_column(String(10), default="active")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)
    closed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    course: Mapped[Course] = relationship(foreign_keys=[course_id])


class AttendanceRecord(Base):
    __tablename__ = "attendance_records"
    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: uid("att-rec"))
    session_id: Mapped[str] = mapped_column(ForeignKey("attendance_sessions.id"), index=True)
    student_id: Mapped[str] = mapped_column(ForeignKey("users.id"), index=True)
    course_id: Mapped[str] = mapped_column(ForeignKey("courses.id"))
    status: Mapped[str] = mapped_column(String(12))  # Present|Provisional|Absent
    distance_meters: Mapped[float | None] = mapped_column(Float, nullable=True)
    location_permission: Mapped[str] = mapped_column(String(12), default="unavailable")
    review_note: Mapped[str | None] = mapped_column(Text, nullable=True)
    reviewed_by: Mapped[str | None] = mapped_column(String(64), nullable=True)
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    scanned_at: Mapped[datetime] = mapped_column(DateTime, default=now)
    student: Mapped[User] = relationship(foreign_keys=[student_id])
    course: Mapped[Course] = relationship(foreign_keys=[course_id])
    __table_args__ = (UniqueConstraint("session_id", "student_id"),)


class Quiz(Base):
    __tablename__ = "quizzes"
    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: uid("quiz"))
    course_id: Mapped[str] = mapped_column(ForeignKey("courses.id"), index=True)
    created_by: Mapped[str] = mapped_column(ForeignKey("users.id"))
    title: Mapped[str] = mapped_column(String(300))
    description: Mapped[str] = mapped_column(Text, default="")
    duration_minutes: Mapped[int] = mapped_column(Integer, default=15)
    is_published: Mapped[bool] = mapped_column(Boolean, default=False)
    available_until: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)
    published_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    course: Mapped[Course] = relationship(foreign_keys=[course_id])
    questions: Mapped[list["QuizQuestion"]] = relationship(order_by="QuizQuestion.order_index", cascade="all, delete-orphan")


class QuizQuestion(Base):
    __tablename__ = "quiz_questions"
    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: uid("qst"))
    quiz_id: Mapped[str] = mapped_column(ForeignKey("quizzes.id"), index=True)
    order_index: Mapped[int] = mapped_column(Integer)
    prompt: Mapped[str] = mapped_column(Text)
    points: Mapped[float] = mapped_column(Float, default=1)
    options: Mapped[list["QuizOption"]] = relationship(order_by="QuizOption.order_index", cascade="all, delete-orphan")


class QuizOption(Base):
    __tablename__ = "quiz_options"
    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: uid("opt"))
    question_id: Mapped[str] = mapped_column(ForeignKey("quiz_questions.id"), index=True)
    order_index: Mapped[int] = mapped_column(Integer)
    text: Mapped[str] = mapped_column(Text)
    is_correct: Mapped[bool] = mapped_column(Boolean, default=False)


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    quiz_id: Mapped[str] = mapped_column(ForeignKey("quizzes.id"), index=True)
    student_id: Mapped[str] = mapped_column(ForeignKey("users.id"))
    started_at: Mapped[datetime] = mapped_column(DateTime, default=now)
    __table_args__ = (UniqueConstraint("quiz_id", "student_id"),)


class QuizSubmission(Base):
    __tablename__ = "quiz_submissions"
    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: uid("sub"))
    quiz_id: Mapped[str] = mapped_column(ForeignKey("quizzes.id"), index=True)
    student_id: Mapped[str] = mapped_column(ForeignKey("users.id"), index=True)
    score: Mapped[float] = mapped_column(Float)
    max_score: Mapped[float] = mapped_column(Float)
    percentage: Mapped[float] = mapped_column(Float)
    submitted_at: Mapped[datetime] = mapped_column(DateTime, default=now)
    answers: Mapped[list["QuizAnswer"]] = relationship(cascade="all, delete-orphan")
    student: Mapped[User] = relationship(foreign_keys=[student_id])
    __table_args__ = (UniqueConstraint("quiz_id", "student_id"),)


class QuizAnswer(Base):
    __tablename__ = "quiz_answers"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    submission_id: Mapped[str] = mapped_column(ForeignKey("quiz_submissions.id"), index=True)
    question_id: Mapped[str] = mapped_column(String(64))
    selected_option_id: Mapped[str] = mapped_column(String(64))
    is_correct: Mapped[bool] = mapped_column(Boolean)
    points_earned: Mapped[float] = mapped_column(Float)
