# Masar - AI Student Success Platform

Masar is an AI-powered early-warning platform for university faculties. It flags students at risk of failing before finals, ranks them by risk **and** academic impact, gives advisors a human-in-the-loop intervention workflow, and answers student questions with a RAG academic advisor grounded in the faculty's own bylaws.

## Live demo

- **App:** https://masar-edu-ai-app.vercel.app
- **API:** https://masar-edu-ai-api.vercel.app/api/health
- **AI demo** (XGBoost + SHAP risk model, RAG advisor over the faculty bylaws, Streamlit): [github.com/Moh22me/masar-ai-demo](https://github.com/Moh22me/masar-ai-demo), embedded in the app under `/ai-lab`

The hosted demo runs on synthetic demo data, which can reset when the free backend cold-starts.

### Demo accounts (password for all: `masar-demo-2026`)

| Role | Email |
|---|---|
| Student | youssef.elsayed@fci.zu.edu.eg |
| Advisor | mona.abdelrahman@fci.zu.edu.eg |
| Lecturer | tarek.mansour@fci.zu.edu.eg |
| Admin | dean.office@fci.zu.edu.eg |

## Features

- **Early-warning priority board:** failure probability combined with academic impact (prerequisite chains, once-a-year courses, capstone blocking), with per-student factor breakdowns
- **Human-in-the-loop interventions:** advisors approve or reject every action with a written reason; nothing reaches a student automatically
- **RAG academic advisor:** answers from the faculty's uploaded documents with source-grounded replies
- **Admin dashboard:** KPIs, most at-risk courses, user/course/enrollment management, risk recomputation
- **Attendance and quizzes:** QR + geofence attendance, server-graded MCQ quizzes with deadlines
- **Arabic/English UI with dark/light mode**
- **Role-based access (JWT):** admin, advisor, lecturer, student

## Tech stack

- **Frontend:** Next.js 15, TypeScript, Tailwind CSS, Recharts (`frontend/`)
- **Backend:** FastAPI, SQLAlchemy, JWT auth, SQLite by default (PostgreSQL-ready), rule/logistic risk engine, local retrieval advisor with optional OpenAI-compatible rephrasing (`backend/`, see its own README)
- **AI demo:** Streamlit, XGBoost, SHAP, fastembed (separate repo, linked above)

## Run locally

Backend (port 8000, demo data auto-seeds on first start):

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Frontend (port 3000):

```bash
cd frontend
npm install
echo "NEXT_PUBLIC_API_BASE_URL=http://localhost:8000" > .env.local
echo "NEXT_PUBLIC_USE_MOCKS=false" >> .env.local
npm run dev
```

API docs at http://localhost:8000/docs. The backend also ships a `Dockerfile`, `docker-compose.yml`, CSV import templates and a CLI (`manage.py`) for loading real data; see `backend/README.md`.
