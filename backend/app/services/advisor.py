"""AI Academic Advisor: retrieval over stored regulation chunks + live data from the database.

Answers only from retrieved sources and the student's own records. If nothing relevant is found, or the
question asks for other students' data / grade changes / demographic inference, it refuses and escalates.
An optional OpenAI-compatible LLM (LLM_API_KEY) can rephrase the grounded answer; retrieval stays local.
"""
import math
import re
from collections import Counter
from datetime import datetime, timezone

import httpx
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import settings
from ..models import Course, KnowledgeChunk, Prerequisite, User
from . import risk as R

STOP = set("a an the of to in on for and or is are be it i my me what if can do does how when will would should this that with from at by as about next course courses student students university".split())
ESCALATION = "Please consult your academic advisor or the Student Affairs office for a decision on this."
REFUSAL_PATTERNS = [
    (r"\b(other|another|someone else'?s?|his|her|their)\b.*\b(grade|gpa|marks?|risk|score|record)s?\b", "I can only discuss your own academic record."),
    (r"\b(gender|nationality|religion|ethnic\w*|race)\b", "Risk and advice never use demographic attributes such as gender or nationality."),
    (r"\b(change|raise|increase|edit|delete|fix)\b.*\b(my )?(grade|gpa|marks?)\b", "I cannot change grades or records."),
    (r"\b(hack|password|exam answers?|cheat\w*)\b", "I cannot help with that request."),
]


def _stem(t: str) -> str:
    for suf in ("al", "ing", "ed", "es", "s"):
        if t.endswith(suf) and len(t) - len(suf) >= 4:
            return t[: -len(suf)]
    return t


def tokens(text: str) -> list[str]:
    return [_stem(t) for t in re.findall(r"\w+", text.lower()) if t not in STOP and len(t) > 1]


def retrieve(db: Session, query: str, k: int = 3) -> list[tuple[float, KnowledgeChunk]]:
    chunks = db.scalars(select(KnowledgeChunk)).all()
    if not chunks:
        return []
    docs = [tokens(c.text + " " + (c.section or "") + " " + c.document_title) for c in chunks]
    avgdl = sum(len(d) for d in docs) / len(docs) or 1
    df = Counter(t for d in docs for t in set(d))
    n = len(docs)
    q = set(tokens(query))
    scored = []
    for c, d in zip(chunks, docs):
        tf = Counter(d)
        s = 0.0
        for t in q:
            if tf[t]:
                idf = math.log(1 + (n - df[t] + 0.5) / (df[t] + 0.5))
                s += idf * tf[t] * 2.2 / (tf[t] + 1.2 * (0.25 + 0.75 * len(d) / avgdl))
        if s > 0:
            scored.append((s, c))
    scored.sort(key=lambda x: x[0], reverse=True)
    return scored[:k]


def _source(c: KnowledgeChunk) -> dict:
    s = {"document_title": c.document_title, "page_number": c.page_number, "excerpt": c.text[:320] + ("..." if len(c.text) > 320 else "")}
    if c.section:
        s["section"] = c.section
    return s


def find_course(db: Session, question: str) -> Course | None:
    m = re.search(r"\b([A-Za-z]{2,3})\s?-?\s?(\d{3})\b", question)
    if m:
        c = db.scalar(select(Course).where(Course.code == f"{m.group(1).upper()} {m.group(2)}"))
        if c:
            return c
    ql = question.lower()
    for c in db.scalars(select(Course)).all():
        if c.name.lower() in ql:
            return c
    return None


def _llm_rephrase(question: str, draft: str, sources: list[dict]) -> str:
    if not settings.LLM_API_KEY:
        return draft
    try:
        ctx = "\n".join(f"- {s['document_title']} p.{s['page_number']}: {s['excerpt']}" for s in sources)
        r = httpx.post(
            settings.LLM_BASE_URL.rstrip("/") + "/chat/completions",
            headers={"Authorization": f"Bearer {settings.LLM_API_KEY}"}, timeout=20,
            json={"model": settings.LLM_MODEL, "temperature": 0.2, "messages": [
                {"role": "system", "content": "You are a university academic advisor assistant. Answer ONLY using the facts in the draft and sources. Do not invent rules. Keep it concise."},
                {"role": "user", "content": f"Question: {question}\n\nGrounded draft:\n{draft}\n\nSources:\n{ctx}"}]})
        r.raise_for_status()
        return r.json()["choices"][0]["message"]["content"].strip() or draft
    except Exception:
        return draft


def answer(db: Session, student: User, question: str) -> dict:
    ts = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    rid = f"adv-msg-{int(datetime.now().timestamp() * 1000)}"
    ql = question.lower()

    for pat, msg in REFUSAL_PATTERNS:
        if re.search(pat, ql):
            return {"id": rid, "answer": msg, "sources": [], "refused": True, "refusal_escalation": ESCALATION,
                    "impact_summary": None, "timestamp": ts}
    other = re.search(r"\bstu-\d{4}-\d{4}\b", ql)
    if other and other.group(0) != student.id.lower():
        return {"id": rid, "answer": "I can only discuss your own academic record.", "sources": [], "refused": True,
                "refusal_escalation": ESCALATION, "impact_summary": None, "timestamp": ts}

    course = find_course(db, question)
    wants_impact = bool(re.search(r"\b(fail|failing|failed|drop|withdraw|retake)\b|what if|impact|delay|رسب|سقط", ql))
    wants_prereq = bool(re.search(r"prerequisite|prereq|register|enrol|take|offered|schedule|semester", ql))

    if course is None and (wants_impact or wants_prereq):
        snaps = R.latest_snapshots(db, settings.CURRENT_TERM, student.id)
        if snaps and re.search(r"\b(my|this) (course|risk)|highest|riskiest", ql):
            course = db.get(Course, max(snaps, key=lambda s: s.priority_score).course_id)

    query = question + (f" {course.code} {course.name}" if course else "")
    if course and wants_impact:
        query += " once a year prerequisite capstone delay graduation"
    hits = retrieve(db, query)
    sources = [_source(c) for _s, c in hits[:2]]

    if course and wants_impact:
        imp = R.impact_for(db, student, course)
        blocked = imp["blocked_courses"]
        delay = imp["expected_delay_semesters"]
        plan = []
        if course.is_once_a_year:
            plan.append(f"Prioritise passing {course.code} this term: it is offered only once per academic year.")
        if blocked:
            plan.append("Courses that depend on it: " + ", ".join(blocked) + ".")
        plan.append(f"Talk to your academic advisor before the withdrawal deadline about a support plan for {course.code}.")
        plan.append("Use TA office hours and practice quizzes to recover before the final exam.")
        txt = (f"Failing {course.code} - {course.name} has "
               f"{'a high' if imp['impact_score'] >= 75 else 'a moderate' if imp['impact_score'] >= 45 else 'a limited'} academic impact. "
               + imp["summary"])
        if hits:
            txt += " Relevant regulation: " + hits[0][1].text[:260].rstrip(". ") + "."
        return {"id": rid, "answer": _llm_rephrase(question, txt, sources), "sources": sources, "refused": False,
                "impact_summary": {
                    "course_code": course.code, "course_name": course.name, "is_once_a_year": course.is_once_a_year,
                    "blocked_courses": blocked,
                    "expected_graduation_delay": (f"Up to {delay} semester(s)" if delay else "No expected delay"),
                    "suggested_next_term_plan": plan},
                "timestamp": ts}

    if not hits or hits[0][0] < 0.5:
        return {"id": rid, "answer": "I could not find this in the university regulations or study plans I have access to, so I will not guess.",
                "sources": [], "refused": True, "refusal_escalation": ESCALATION, "impact_summary": None, "timestamp": ts}

    parts = [hits[0][1].text]
    if len(hits) > 1 and hits[1][0] > 0.6 * hits[0][0]:
        parts.append(hits[1][1].text)
        sources = [_source(c) for _s, c in hits[:2]]
    txt = "According to the university regulations: " + " ".join(parts)
    if course and wants_prereq:
        pre = db.execute(select(Course.code, Course.name).join(Prerequisite, Prerequisite.prerequisite_id == Course.id)
                         .where(Prerequisite.course_id == course.id)).all()
        txt += (f" Prerequisites for {course.code} - {course.name}: " + ", ".join(f"{c} - {n}" for c, n in pre) + "."
                if pre else f" {course.code} - {course.name} has no recorded prerequisites.")
        txt += f" It is offered {'once per academic year' if course.is_once_a_year else 'every semester'}."
    return {"id": rid, "answer": _llm_rephrase(question, txt, sources), "sources": sources, "refused": False,
            "impact_summary": None, "timestamp": ts}
