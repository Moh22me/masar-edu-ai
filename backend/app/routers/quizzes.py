from collections import defaultdict
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..models import (Course, Enrollment, Quiz, QuizAnswer, QuizAttempt, QuizOption, QuizQuestion,
                      QuizSubmission, User, now)
from ..security import get_current_user, require_roles
from ..services import risk as R
from .common import iso, is_enrolled, owns_course

router = APIRouter(prefix="/api/quizzes", tags=["quizzes"])


def _parse_dt(v: str | None):
    if not v:
        return None
    from datetime import datetime, timezone
    try:
        d = datetime.fromisoformat(v.replace("Z", "+00:00"))
    except ValueError:
        raise HTTPException(422, "available_until must be an ISO date-time.")
    return d.astimezone(timezone.utc).replace(tzinfo=None) if d.tzinfo else d


def summary(db: Session, q: Quiz, user: User) -> dict:
    d = {"id": q.id, "course_id": q.course_id, "course_code": q.course.code, "course_name": q.course.name,
         "title": q.title, "description": q.description, "duration_minutes": q.duration_minutes,
         "is_published": q.is_published, "available_until": iso(q.available_until), "created_at": iso(q.created_at),
         "published_at": iso(q.published_at), "question_count": len(q.questions)}
    if user.role == "student":
        sub = db.scalar(select(QuizSubmission).where(QuizSubmission.quiz_id == q.id, QuizSubmission.student_id == user.id))
        d.update({"has_submitted": sub is not None, "my_score": sub.score if sub else None,
                  "my_max_score": sub.max_score if sub else None, "my_percentage": sub.percentage if sub else None,
                  "my_submitted_at": iso(sub.submitted_at) if sub else None})
    else:
        d["submission_count"] = db.scalar(select(func.count()).select_from(QuizSubmission).where(QuizSubmission.quiz_id == q.id)) or 0
    return d


def questions_payload(q: Quiz, reveal: bool) -> list[dict]:
    out = []
    for qu in q.questions:
        opts = []
        for o in qu.options:
            od = {"id": o.id, "order_index": o.order_index, "text": o.text}
            if reveal:
                od["is_correct"] = o.is_correct
            opts.append(od)
        out.append({"id": qu.id, "order_index": qu.order_index, "prompt": qu.prompt, "points": qu.points, "options": opts})
    return out


def _quiz(db: Session, qid: str) -> Quiz:
    q = db.get(Quiz, qid)
    if not q:
        raise HTTPException(404, "Quiz not found.")
    return q


def submission_payload(db: Session, sub: QuizSubmission, q: Quiz) -> dict:
    ans = {a.question_id: a for a in sub.answers}
    breakdown = []
    for qu in q.questions:
        a = ans.get(qu.id)
        correct = next((o.id for o in qu.options if o.is_correct), "")
        breakdown.append({"question_id": qu.id, "prompt": qu.prompt, "selected_option_id": a.selected_option_id if a else "",
                          "correct_option_id": correct, "is_correct": bool(a and a.is_correct),
                          "points_earned": a.points_earned if a else 0, "max_points": qu.points})
    return {"id": sub.id, "score": sub.score, "max_score": sub.max_score, "percentage": sub.percentage,
            "submitted_at": iso(sub.submitted_at), "breakdown": breakdown}


@router.get("")
def list_quizzes(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    qq = select(Quiz).order_by(Quiz.created_at.desc())
    if user.role == "student":
        qq = qq.where(Quiz.is_published.is_(True), Quiz.course_id.in_(
            select(Enrollment.course_id).where(Enrollment.student_id == user.id, Enrollment.term == settings.CURRENT_TERM)))
    elif user.role == "lecturer":
        qq = qq.where(Quiz.course_id.in_(select(Course.id).where(Course.lecturer_id == user.id)))
    return [summary(db, q, user) for q in db.scalars(qq).all()]


class QuestionIn(BaseModel):
    prompt: str
    points: float = 1
    options: list[str]
    correct_option_index: int


class CreateQuizIn(BaseModel):
    course_id: str
    title: str
    description: str = ""
    duration_minutes: int = 15
    available_until: str | None = None
    questions: list[QuestionIn]


@router.post("")
def create_quiz(body: CreateQuizIn, db: Session = Depends(get_db), user: User = Depends(require_roles("lecturer", "admin"))):
    course = db.get(Course, body.course_id)
    if not course:
        raise HTTPException(404, "Course not found.")
    if not owns_course(user, course):
        raise HTTPException(403, "You are not the lecturer of this course.")
    if not body.title.strip():
        raise HTTPException(422, "Quiz title is required.")
    if not body.questions:
        raise HTTPException(422, "A quiz needs at least one question.")
    if body.duration_minutes < 1:
        raise HTTPException(422, "Duration must be at least 1 minute.")
    q = Quiz(course_id=course.id, created_by=user.id, title=body.title.strip(), description=body.description,
             duration_minutes=body.duration_minutes, available_until=_parse_dt(body.available_until))
    for qi, qs in enumerate(body.questions):
        if len(qs.options) < 2 or not 0 <= qs.correct_option_index < len(qs.options):
            raise HTTPException(422, f"Question {qi + 1}: need >= 2 options and a valid correct option.")
        qu = QuizQuestion(order_index=qi, prompt=qs.prompt, points=qs.points)
        for oi, text in enumerate(qs.options):
            qu.options.append(QuizOption(order_index=oi, text=text, is_correct=(oi == qs.correct_option_index)))
        q.questions.append(qu)
    db.add(q)
    db.commit()
    return {"quiz": {**summary(db, q, user), "questions": questions_payload(q, True)}}


@router.post("/{qid}/publish")
def publish(qid: str, db: Session = Depends(get_db), user: User = Depends(require_roles("lecturer", "admin"))):
    q = _quiz(db, qid)
    if not owns_course(user, q.course):
        raise HTTPException(403, "Only the course lecturer can publish this quiz.")
    if not q.is_published:
        q.is_published, q.published_at = True, now()
        db.commit()
    return {"quiz": summary(db, q, user), "message": "Quiz published. Enrolled students can now take it."}


@router.get("/{qid}")
def quiz_detail(qid: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    q = _quiz(db, qid)
    base = {"id": q.id, "course_id": q.course_id, "course_code": q.course.code, "course_name": q.course.name,
            "title": q.title, "description": q.description, "duration_minutes": q.duration_minutes,
            "is_published": q.is_published, "available_until": iso(q.available_until)}
    if user.role != "student":
        if user.role == "lecturer" and not owns_course(user, q.course):
            raise HTTPException(403, "You do not teach this course.")
        return {"quiz": {**base, "questions": questions_payload(q, True)}}
    if not q.is_published or not is_enrolled(db, user.id, q.course_id):
        raise HTTPException(404, "Quiz not found.")
    sub = db.scalar(select(QuizSubmission).where(QuizSubmission.quiz_id == q.id, QuizSubmission.student_id == user.id))
    if sub:
        return {"quiz": {**base, "questions": questions_payload(q, False)}, "already_submitted": True,
                "remaining_seconds": 0, "submission": submission_payload(db, sub, q)}
    if q.available_until and now() > q.available_until:
        raise HTTPException(400, "This quiz is closed.")
    att = db.scalar(select(QuizAttempt).where(QuizAttempt.quiz_id == q.id, QuizAttempt.student_id == user.id))
    if not att:
        att = QuizAttempt(quiz_id=q.id, student_id=user.id)
        db.add(att)
        db.commit()
    remaining = max(0, int(q.duration_minutes * 60 - (now() - att.started_at).total_seconds()))
    return {"quiz": {**base, "questions": questions_payload(q, False)}, "already_submitted": False,
            "remaining_seconds": remaining, "submission": None}


class AnswerIn(BaseModel):
    question_id: str
    selected_option_id: str


class SubmitIn(BaseModel):
    answers: list[AnswerIn]


@router.post("/{qid}/submit")
def submit(qid: str, body: SubmitIn, db: Session = Depends(get_db), user: User = Depends(require_roles("student"))):
    q = _quiz(db, qid)
    if not q.is_published or not is_enrolled(db, user.id, q.course_id):
        raise HTTPException(404, "Quiz not found.")
    if db.scalar(select(QuizSubmission.id).where(QuizSubmission.quiz_id == q.id, QuizSubmission.student_id == user.id)):
        raise HTTPException(409, "You have already submitted this quiz.")
    if q.available_until and now() > q.available_until:
        raise HTTPException(400, "This quiz is closed.")
    att = db.scalar(select(QuizAttempt).where(QuizAttempt.quiz_id == q.id, QuizAttempt.student_id == user.id))
    if att and now() > att.started_at + timedelta(minutes=q.duration_minutes, seconds=30):
        raise HTTPException(400, "Time is up: the quiz duration has elapsed.")
    chosen = {a.question_id: a.selected_option_id for a in body.answers}
    sub = QuizSubmission(quiz_id=q.id, student_id=user.id, score=0, max_score=0, percentage=0)
    score = maxs = 0.0
    for qu in q.questions:
        maxs += qu.points
        sel = chosen.get(qu.id)
        opt = next((o for o in qu.options if o.id == sel), None)
        if sel is not None and opt is None:
            raise HTTPException(422, f"Invalid option for question {qu.id}.")
        ok = bool(opt and opt.is_correct)
        earned = qu.points if ok else 0.0
        score += earned
        if opt:
            sub.answers.append(QuizAnswer(question_id=qu.id, selected_option_id=opt.id, is_correct=ok, points_earned=earned))
    sub.score, sub.max_score = score, maxs
    sub.percentage = round(100 * score / maxs, 1) if maxs else 0.0
    db.add(sub)
    db.flush()
    snap = R.recompute_student_course(db, user.id, q.course_id)
    db.commit()
    return {"submission": submission_payload(db, sub, q),
            "updated_risk": R.update_snapshot_payload(snap, user.id, q.course_id)}


@router.get("/{qid}/analytics")
def analytics(qid: str, db: Session = Depends(get_db), user: User = Depends(require_roles("lecturer", "admin"))):
    q = _quiz(db, qid)
    if not owns_course(user, q.course):
        raise HTTPException(403, "Only the course lecturer can view analytics.")
    subs = db.scalars(select(QuizSubmission).where(QuizSubmission.quiz_id == q.id).order_by(QuizSubmission.submitted_at)).all()
    enrolled = db.scalar(select(func.count()).select_from(Enrollment).where(Enrollment.course_id == q.course_id, Enrollment.term == settings.CURRENT_TERM)) or 0
    answers = defaultdict(list)
    for s in subs:
        for a in s.answers:
            answers[a.question_id].append(a)
    perf = []
    for qu in q.questions:
        al = answers.get(qu.id, [])
        correct = sum(1 for a in al if a.is_correct)
        perf.append({"question_id": qu.id, "order_index": qu.order_index, "prompt": qu.prompt, "points": qu.points,
                     "total_attempts": len(al), "correct_count": correct,
                     "accuracy_percentage": round(100 * correct / len(al), 1) if al else 0.0,
                     "options": [{"id": o.id, "text": o.text, "is_correct": o.is_correct,
                                  "selected_count": sum(1 for a in al if a.selected_option_id == o.id)} for o in qu.options]})
    n = len(subs)
    hardest = sorted([p for p in perf if p["total_attempts"]], key=lambda p: p["accuracy_percentage"])[:3]
    return {
        "quiz": {"id": q.id, "course_id": q.course_id, "course_code": q.course.code, "course_name": q.course.name,
                 "title": q.title, "duration_minutes": q.duration_minutes, "is_published": q.is_published},
        "submission_count": n, "enrolled_count": enrolled,
        "average_score": round(sum(s.score for s in subs) / n, 2) if n else 0.0,
        "average_percentage": round(sum(s.percentage for s in subs) / n, 1) if n else 0.0,
        "student_results": [{"submission_id": s.id, "student_id": s.student_id, "student_name": s.student.full_name,
                             "student_email": s.student.email, "score": s.score, "max_score": s.max_score,
                             "percentage": s.percentage, "submitted_at": iso(s.submitted_at)} for s in subs],
        "hardest_questions": hardest, "question_performance": perf,
    }
