"""Demo data. Realistic but synthetic. Replace with real data via `python manage.py import-csv`.
Everything seeded here goes through the same code paths as real data (risk engine, interventions, quizzes)."""
import random
from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from .config import settings
from .models import (AuditLog, Course, Enrollment, Intervention, KnowledgeChunk, Quiz, QuizOption,
                     QuizQuestion, RiskSnapshot, User, now)
from .services import risk as R
from .services.data import upsert_course, upsert_enrollment, upsert_user

PW = settings.DEMO_PASSWORD

COURSES = [  # code, name, dept, once_a_year, prerequisites, lecturer
    ("CS 204", "Data Structures", "Computer Science", False, [], "lec-209"),
    ("MA 201", "Discrete Math", "Mathematics", False, [], "lec-211"),
    ("CS 210", "Databases", "Computer Science", False, [], "lec-210"),
    ("CS 220", "Networks", "Computer Science", False, ["MA 201"], "lec-210"),
    ("CS 301", "Algorithms", "Computer Science", True, ["CS 204", "MA 201"], "lec-209"),
    ("CS 305", "Operating Systems", "Computer Science", False, ["MA 201"], "lec-210"),
    ("CS 310", "Software Engineering", "Computer Science", False, ["CS 210"], "lec-211"),
    ("CS 412", "Distributed Systems", "Computer Science", True, ["CS 301"], "lec-211"),
    ("CS 418", "Compiler Design", "Computer Science", False, ["CS 301"], "lec-211"),
    ("CS 422", "Cloud Computing", "Computer Science", False, ["CS 210", "CS 305"], "lec-211"),
    ("CS 450", "Capstone Project", "Computer Science", True, ["CS 301", "CS 210"], "lec-211"),
]
YEAR_COURSES = {1: ["CS 204", "MA 201"], 2: ["MA 201", "CS 210", "CS 204"], 3: ["CS 301", "CS 305", "CS 220", "CS 210"],
                4: ["CS 450", "CS 412", "CS 418", "CS 422", "CS 301"]}
FIRST = ["Ahmed", "Mohamed", "Omar", "Ali", "Hassan", "Khaled", "Mostafa", "Karim", "Tamer", "Hany", "Sara", "Nour", "Laila",
         "Salma", "Yara", "Hana", "Dina", "Mona", "Farida", "Rana", "Ziad", "Adel", "Ibrahim", "Mahmoud", "Nada", "Aya", "Jana", "Malak"]
LAST = ["Hassan", "Ibrahim", "Mahmoud", "Farouk", "Nabil", "Saad", "Mansour", "Fathy", "Sherif", "Gamal", "Soliman", "Adel",
        "Khalil", "Abdelaziz", "Morsy", "Zaki", "Hamdy", "Tawfik", "Fouad", "Ramadan"]
DEPTS = ["Computer Science", "Information Systems", "Information Technology", "Artificial Intelligence"]

# Personas: (id, name, year, dept, gpa, {course: (midterm, lab, assign, lms, attendance)}, trend delta)
PERSONAS = [
    ("stu-2023-0412", "Youssef El-Sayed", 4, "Computer Science", 2.9,
     {"CS 301": (57, 56, 74, 62, 74), "CS 412": (76, 75, 88, 78, 90), "CS 422": (80, 82, 90, 80, 92)}, "worsening"),
    ("stu-2025-1108", "Mariam Hassan", 2, "Computer Science", 2.4,
     {"MA 201": (46, 55, 45, 50, 70), "CS 210": (72, 70, 85, 70, 88), "CS 204": (68, 70, 80, 66, 85)}, "stable"),
    ("stu-2024-0891", "Omar Tarek", 3, "Information Systems", 2.3,
     {"CS 210": (48, 52, 55, 40, 62), "CS 305": (70, 68, 80, 64, 82)}, "worsening"),
    ("stu-2023-0219", "Nour Abdelrahman", 4, "Computer Science", 2.6,
     {"CS 450": (55, 58, 60, 55, 70), "CS 418": (72, 70, 82, 70, 86)}, "worsening"),
    ("stu-2024-0633", "Salma Fouad", 3, "Information Technology", 2.8,
     {"CS 220": (58, 62, 70, 58, 75), "CS 301": (78, 80, 90, 76, 92)}, "improving"),
]


def _chunks() -> list[tuple]:
    D1 = "SAMPLE Credit-Hour Bylaw (replace with the real faculty bylaw)"
    D2 = "SAMPLE CS Department Study Plan (replace with the real study plan)"
    return [
        (D1, 12, "Article 12 - Course Prerequisites",
         "A student may register for a course only after passing all of its prerequisites with at least a D grade (1.0). Prerequisites are listed in the department study plan."),
        (D1, 14, "Article 14 - Annual Offerings",
         "Courses designated as annual offerings are scheduled once per academic year. A student who fails an annual course must wait until the next academic year to retake it, which may delay courses that depend on it."),
        (D1, 15, "Article 15 - Capstone Registration",
         "Registration for the graduation project (Capstone) requires successful completion of all core Level-3 prerequisite courses. A student cannot register Capstone credits while a required prerequisite is outstanding."),
        (D1, 18, "Article 18 - Withdrawal",
         "A student may withdraw from a course before the end of Week 10 with a W grade that does not affect the GPA. Withdrawal after that deadline is recorded as a failure unless approved by the Dean for documented reasons."),
        (D1, 21, "Article 21 - Attendance",
         "A student who is absent from more than 25 percent of scheduled classes in a course is denied the final examination in that course. Excused absences require documentation submitted to the department within one week."),
        (D1, 24, "Article 24 - Academic Probation",
         "A student whose cumulative GPA falls below 2.0 is placed on academic probation and must meet the academic advisor each month. The credit-hour load is limited to 12 credit hours while on probation."),
        (D1, 27, "Article 27 - Retaking Courses",
         "A student may retake a failed course. The new grade replaces the old grade in the GPA, with a maximum grade of B+ for retaken courses."),
        (D1, 30, "Article 30 - Credit Load",
         "The normal credit-hour load per semester is 15-18 credit hours. A student with cumulative GPA of 3.0 or above may register up to 21 credit hours with advisor approval."),
        (D1, 33, "Article 33 - Final Examination Rules",
         "Final examinations account for 40 to 60 percent of the course grade. A student must obtain at least 30 percent of the final examination mark to pass the course."),
        (D2, 6, "Prerequisite Chain Matrix",
         "CS 301 Algorithms is a prerequisite for CS 450 Capstone, CS 412 Distributed Systems and CS 418 Compiler Design. CS 301 requires CS 204 Data Structures and MA 201 Discrete Math."),
        (D2, 8, "Course Offering Schedule",
         "CS 301 Algorithms, CS 412 Distributed Systems and CS 450 Capstone are offered in the Fall semester only. Other courses are offered every semester."),
        (D2, 9, "Graduation Requirements",
         "Graduation requires 132 credit hours, a cumulative GPA of at least 2.0, and successful completion of the Capstone project."),
    ]


def seed_knowledge(db: Session) -> None:
    for t, p, s, x in _chunks():
        db.add(KnowledgeChunk(document_title=t, page_number=p, section=s, text=x))


def _feats(vals, wdelta, w, W):
    m, l, a, g, att = vals
    k = (W - w) / max(1, W - 1)  # 1 at first week, 0 at current week
    sign = {"worsening": 1, "improving": -1, "stable": 0}[wdelta]
    d = sign * 30 * k
    f = lambda v, mult=1.0: max(5.0, min(100.0, v + d * mult))
    # midterm only known from week 6 onward
    return {"midterm_score": f(m) if w >= 6 else None, "lab_score": f(l, 0.8), "assignment_rate": f(a, 0.9),
            "lms_engagement": f(g, 1.2), "attendance_rate": f(att, 0.6), "quiz_average": None, "prior_gpa": None}


def _history(db: Session, enr: Enrollment, vals, trend: str, W: int, term_start: datetime):
    for w in range(1, W):
        feats = _feats(vals, trend, w, W)
        feats["prior_gpa"] = enr.student.gpa
        R.snapshot_enrollment(db, enr, week_index=w, feats=feats, captured_at=term_start + timedelta(weeks=w), sync=False)


def seed_demo(db: Session) -> None:
    rng = random.Random(2026)
    W = R.current_week_index()
    term_start = datetime.combine(settings.TERM_START_DATE, datetime.min.time())

    # --- staff
    upsert_user(db, dict(id="adv-104", full_name="Dr. Mona Abdelrahman", email="mona.abdelrahman@fci.zu.edu.eg", password=PW,
                         role="advisor", department="Computer Science", title="Academic Advisor · CS Cohort"))
    upsert_user(db, dict(id="lec-209", full_name="Dr. Tarek Mansour", email="tarek.mansour@fci.zu.edu.eg", password=PW,
                         role="lecturer", department="Computer Science", title="Course Lecturer · CS 301 Algorithms"))
    upsert_user(db, dict(id="lec-210", full_name="Dr. Salwa Fathy", email="salwa.fathy@fci.zu.edu.eg", password=PW,
                         role="lecturer", department="Computer Science", title="Course Lecturer · Databases & Networks"))
    upsert_user(db, dict(id="lec-211", full_name="Dr. Karim Nabil", email="karim.nabil@fci.zu.edu.eg", password=PW,
                         role="lecturer", department="Computer Science", title="Course Lecturer · Senior Courses"))
    upsert_user(db, dict(id="adm-001", full_name="Prof. Hisham El-Gamal", email="dean.office@fci.zu.edu.eg", password=PW,
                         role="admin", department="Faculty Administration", title="Vice Dean for Education & Student Affairs"))
    # --- courses
    for code, name, dept, once, pre, lec in COURSES:
        upsert_course(db, dict(code=code, name=name, department=dept, is_once_a_year=once, lecturer_id=lec, prerequisite_codes=pre, credits=3))

    # --- students
    specs = []  # (user, {course: vals}, trend)
    for sid, name, year, dept, gpa, cmap, trend in PERSONAS:
        u = upsert_user(db, dict(id=sid, full_name=name, email=f"{name.lower().replace(' ', '.').replace('-', '')}@fci.zu.edu.eg", password=PW,
                                 role="student", department=dept, academic_year=year, gpa=gpa,
                                 credits_completed=year * 30 - 6, credits_remaining=max(12, 132 - (year * 30 - 6)),
                                 title=f"Level {year}" + (" · Final-Year Student" if year == 4 else " Student")))
        specs.append((u, cmap, trend))
    used = {p[1] for p in PERSONAS}
    n = 0
    while n < 43:
        name = f"{rng.choice(FIRST)} {rng.choice(LAST)}"
        if name in used:
            continue
        used.add(name)
        n += 1
        year = rng.choice([1, 2, 2, 3, 3, 4, 4])
        q = rng.betavariate(6, 2)  # latent academic strength, mostly healthy
        gpa = round(max(1.4, min(3.9, 1.2 + 2.7 * q + rng.gauss(0, 0.2))), 2)
        sid = f"stu-{2027 - year}-{rng.randint(1000, 9999)}"
        u = upsert_user(db, dict(id=sid, full_name=name, email=f"{name.lower().replace(' ', '.')}{n}@fci.zu.edu.eg", password=PW,
                                 role="student", department=rng.choice(DEPTS), academic_year=year, gpa=gpa,
                                 credits_completed=year * 30 - 6, credits_remaining=max(12, 132 - (year * 30 - 6)),
                                 title=f"Level {year}" + (" · Final-Year Student" if year == 4 else " Student")))
        cmap = {}
        for code in rng.sample(YEAR_COURSES[year], k=min(3, len(YEAR_COURSES[year]))):
            base = q * 100 + rng.gauss(0, 9)
            cmap[code] = tuple(max(15.0, min(98.0, base + rng.gauss(0, 7))) for _ in range(5))
        specs.append((u, cmap, rng.choice(["stable", "stable", "worsening", "improving"])))
    db.flush()

    # --- enrollments + current term + weekly history
    for u, cmap, trend in specs:
        for code, vals in cmap.items():
            m, l, a, g, att = vals
            enr = upsert_enrollment(db, dict(student_id=u.id, course_code=code, term=settings.CURRENT_TERM, midterm_score=m,
                                             lab_score=l, assignment_rate=a, lms_engagement=g, baseline_attendance=att))
            _history(db, enr, vals, trend, W, term_start)
            R.snapshot_enrollment(db, enr, week_index=W, captured_at=now())
    # --- previous term (Spring 2026) for the term selector / trend charts
    prev_codes = ["CS 204", "MA 201", "CS 210"]
    for u, cmap, trend in specs:
        if u.academic_year == 1:
            continue
        for code in rng.sample(prev_codes, 2):
            base = (u.gpa or 2.5) / 4 * 100 + rng.gauss(0, 8)
            vals = tuple(max(15.0, min(98.0, base + rng.gauss(0, 8))) for _ in range(5))
            enr = upsert_enrollment(db, dict(student_id=u.id, course_code=code, term="Spring 2026", midterm_score=vals[0], lab_score=vals[1],
                                             assignment_rate=vals[2], lms_engagement=vals[3], baseline_attendance=vals[4]))
            _history(db, enr, vals, "stable", 12, datetime(2026, 2, 15))
            feats = _feats(vals, "stable", 12, 12)
            feats["prior_gpa"] = u.gpa
            R.snapshot_enrollment(db, enr, week_index=12, feats=feats, captured_at=datetime(2026, 5, 20), sync=False)
    db.flush()

    # --- vary intervention states so the workflow has history
    inters = db.query(Intervention).order_by(Intervention.priority_score.desc()).all()
    advisor = db.get(User, "adv-104")
    for idx, it in enumerate(inters):
        if idx in (1, 3):
            it.status, it.student_notified = "approved", True
            it.audit.append(AuditLog(action="approved", actor_name=advisor.full_name, actor_role="advisor", note="Approved by academic advisor."))
        elif idx == 5:
            it.status, it.student_notified, it.risk_after = "done", True, max(20.0, it.risk_before - 22)
            it.audit.append(AuditLog(action="approved", actor_name=advisor.full_name, actor_role="advisor", note="Approved by academic advisor."))
            it.audit.append(AuditLog(action="follow_up_checked", actor_name=advisor.full_name, actor_role="advisor",
                                     note=f"Follow-up recorded updated priority score ({round(it.risk_before)} -> {round(it.risk_after)})."))
            it.audit.append(AuditLog(action="marked_done", actor_name=advisor.full_name, actor_role="advisor", note="Intervention marked done after follow-up."))
        elif idx == 7:
            it.status, it.rejection_reason = "rejected", "Student already enrolled in the faculty tutoring programme."
            it.audit.append(AuditLog(action="rejected", actor_name=advisor.full_name, actor_role="advisor", note=it.rejection_reason))
    # --- regulations (RAG) + one published demo quiz
    seed_knowledge(db)
    _demo_quiz(db)
    db.commit()


def _demo_quiz(db: Session) -> None:
    course = db.query(Course).filter_by(code="CS 301").one()
    q = Quiz(course_id=course.id, created_by="lec-209", title="Quiz 1: Asymptotic Analysis", is_published=True, published_at=now(),
             description="Big-O, recurrences and basic sorting. 10 minutes.", duration_minutes=10)
    items = [("What is the worst-case time complexity of merge sort?", ["O(n)", "O(n log n)", "O(n^2)", "O(log n)"], 1),
             ("Which recurrence describes binary search?", ["T(n)=T(n/2)+O(1)", "T(n)=2T(n/2)+O(n)", "T(n)=T(n-1)+O(1)", "T(n)=2T(n-1)"], 0),
             ("Which notation gives an asymptotic upper bound?", ["Omega", "Theta", "Big-O", "little-o of n"], 2),
             ("Quick sort worst case occurs when the pivot is:", ["The median", "Always the smallest or largest element", "Random", "Never the maximum"], 1)]
    for i, (p, opts, c) in enumerate(items):
        qu = QuizQuestion(order_index=i, prompt=p, points=1)
        for j, t in enumerate(opts):
            qu.options.append(QuizOption(order_index=j, text=t, is_correct=(j == c)))
        q.questions.append(qu)
    db.add(q)
