# Masar EDU AI - Backend

FastAPI + SQLAlchemy backend for the **Masar** early-warning platform (student failure risk, impact-aware priority board,
human-in-the-loop interventions, RAG academic advisor, admin dashboard, QR + geofence attendance, MCQ quizzes).
It implements exactly the contract in the frontend's `src/types/api.ts` and `src/services/endpoints/*`.

## Quick start (3 commands)

```bash
cd masar-backend
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
(or just `./run.sh` / `run.bat`). On first start, with an empty database, demo data is loaded automatically
(`AUTO_SEED_DEMO=true`). API docs: <http://localhost:8000/docs>. Health: <http://localhost:8000/api/health>.

### Connect the frontend
In the frontend project's `.env.local`:
```
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
NEXT_PUBLIC_USE_MOCKS=false
```
then `npm install && npm run dev` (port 3000; CORS already allows it, change `CORS_ORIGINS` in `.env` if needed).

**Demo role cards on the login page:** the frontend's quick-switch cards create a *fake* token locally. The backend accepts those fake tokens
only while `ALLOW_DEMO_TOKENS=true` (default when demo data is on). The clean fix is the one-line patch in
`patches/frontend-demo-login.patch` (`cd frontend && patch -p1 < ../masar-backend/patches/frontend-demo-login.patch`), which makes the cards do a real login.

### Demo accounts (password for all: `masar-demo-2026`)
| Role | Email |
|---|---|
| Student | youssef.elsayed@fci.zu.edu.eg (id `stu-2023-0412`) |
| Advisor | mona.abdelrahman@fci.zu.edu.eg |
| Lecturer | tarek.mansour@fci.zu.edu.eg (teaches CS 301) |
| Admin | dean.office@fci.zu.edu.eg |

Demo proof case: **Youssef** (final year, 34% failure probability, CS 301 is once-a-year and blocks Capstone) ranks above **Mariam**
(70% probability, MA 201 offered every semester) because priority combines probability *and* academic impact.

## Real data (not mock responses)
Nothing is hardcoded in the endpoints: every response is computed from the database. The demo data is only rows in the DB.
To switch to real data:

```bash
python manage.py reset-db                         # wipe demo data (empty tables)
# set AUTO_SEED_DEMO=false and ALLOW_DEMO_TOKENS=false in .env
python manage.py create-user --email admin@uni.edu.eg --name "Admin" --role admin --password 'StrongPass!'
python manage.py import-csv users data/templates/users.csv          # see the template columns
python manage.py import-csv courses data/templates/courses.csv      # prerequisite_codes separated by ';'
python manage.py import-csv enrollments data/templates/enrollments.csv   # scores 0-100; recomputes risk
python manage.py ingest-docs data/docs/bylaw.txt --title "Credit-Hour Bylaw"   # advisor knowledge (.txt/.pdf)
```
Imports are idempotent (re-running updates rows). The same can be done through the API (`POST /api/admin/users|courses|enrollments`).
Risk is recomputed automatically on every enrollment import, QR attendance scan/review and quiz submission, or manually:
`python manage.py recompute` / `POST /api/admin/recompute-risk`. A new weekly snapshot is stored per week (`TERM_START_DATE` defines week 1),
which drives the trend charts. Use `CURRENT_TERM` / `TERM_START_DATE` in `.env` for the new semester.

Database: SQLite file `masar.db` by default. For PostgreSQL set `DATABASE_URL=postgresql+psycopg2://user:pass@host/db` and `pip install psycopg2-binary`.

## Project layout
```
app/
  main.py              app, CORS, startup (creates tables, optional demo seed)
  models.py            database schema (users, courses, enrollments, risk snapshots, interventions, attendance, quizzes, knowledge)
  security.py          PBKDF2 password hashing, JWT auth, role guards, QR signing
  routers/             auth, risk, interventions, advisor, admin, attendance, quizzes
  services/risk.py     failure probability (explainable), impact, priority, snapshots, auto-created interventions
  services/advisor.py  retrieval (BM25) + live data -> grounded answers, refusals, optional LLM phrasing
  services/data.py     idempotent upserts used by API, CSV import and seed
  seed.py              demo data
manage.py              CLI: seed-demo, reset-db, create-user, import-csv, ingest-docs, recompute
tests/                 pytest end-to-end tests (run: python -m pytest -q)
docs/API.md            endpoint table and scoring formulas
patches/               optional frontend patch
```

## Tests and verification
* `python -m pytest -q` - 10 end-to-end tests (auth/roles, priority proof case, interventions workflow, advisor, admin KPIs, attendance + geofence,
  quizzes, real-data entry).
* Contract check: JSON returned by every endpoint (36 live responses across all roles) was compiled against the frontend's `src/types/api.ts`
  with `tsc --strict`; zero type errors.

## Behaviour notes
* Roles: students see only their own data; advisors/admins approve/reject/follow-up interventions; lecturers are read-only on interventions;
  admin dashboard is admin-only; attendance/quizzes are managed by the course lecturer.
* Attendance: signed rotating QR token (valid interval + 5 s); inside the geofence = **Present**, outside / no location permission = **Provisional**
  (lecturer confirms or rejects); closing a session marks non-scanners **Absent**.
* Advisor: answers only from stored regulation passages and the student's own records. Questions about other students, grade changes,
  demographic inference, or anything not found are refused with an escalation message. Optional: set `LLM_API_KEY` to let an
  OpenAI-compatible model rephrase the grounded answer (falls back to the built-in answer on any error; this optional path is not covered by tests).
* The regulation texts loaded by the demo are **sample text** - ingest the real bylaw/study plan for real answers. Advisor retrieval is English keyword based.
* Set a long random `SECRET_KEY` in `.env` before any real deployment.

## بالعربي - تشغيل سريع
1. `pip install -r requirements.txt`
2. `uvicorn app.main:app --reload --port 8000` (الداتا التجريبية بتتحمّل أوتوماتيك أول مرة)
3. في الفرونت: `NEXT_PUBLIC_USE_MOCKS=false` و `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000`
4. للدخول بداتا حقيقية: `python manage.py reset-db` ثم `import-csv` (القوالب في `data/templates`).
