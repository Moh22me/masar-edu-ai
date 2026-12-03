# API reference

Base URL `http://localhost:8000`. Interactive docs: `/docs` (Swagger). All endpoints except `/api/auth/login` and `/api/health`
need `Authorization: Bearer <access_token>`. Errors are `{"detail": "message"}` (what the frontend `apiClient` reads).
Types match `src/types/api.ts` in the frontend (verified with the TypeScript compiler, see README).

| Method | Path | Roles | Notes |
|---|---|---|---|
| POST | /api/auth/login | public | `{email,password}` -> `LoginResponse` |
| GET | /api/auth/me | any | current user |
| GET | /api/risk/priority-board | any (student: own rows) | `?include_low=true&limit=200`, sorted by priority |
| GET | /api/student/{id}/risk | staff, or the student | highest-priority course of the student |
| GET | /api/student/{id}/insights | staff, or the student | GPA, credits, weekly history, SHAP-style reasons |
| GET | /api/student/{id}/impact?course=<id or code> | staff, or the student | graduation impact of failing a course |
| GET | /api/interventions | any (student: own) | cases with audit log |
| POST | /api/interventions/{id}/approve | advisor, admin | `{advisor_note?}`; pending only |
| POST | /api/interventions/{id}/reject | advisor, admin | `{reason}` required; pending only |
| POST | /api/interventions/{id}/follow-up | advisor, admin | approved only; recomputes risk, marks done |
| POST | /api/advisor/chat | any | `{student_id,question}` -> grounded answer + sources, or refusal |
| GET | /api/admin/university-summary?term= | admin | KPIs, trends, departments, courses |
| GET | /api/courses | any | lecturer: own courses; student: enrolled |
| GET | /api/attendance/sessions | any | sessions (+ `my_records` for students) |
| POST | /api/attendance/session | lecturer, admin | radius 50-80 m, QR interval 10-20 s |
| GET | /api/attendance/session/{id}/qr | lecturer, admin | fresh signed QR token + live records |
| POST | /api/attendance/session/{id}/close | lecturer, admin | marks non-scanners Absent |
| POST | /api/attendance/scan | student | geofence check -> Present / Provisional |
| POST | /api/attendance/{recordId}/review | lecturer, admin | `confirm`/`reject` Provisional |
| GET/POST | /api/quizzes | any / lecturer, admin | list (students: published, enrolled) / create |
| GET | /api/quizzes/{id} | any | students never receive `is_correct` |
| POST | /api/quizzes/{id}/publish | lecturer, admin | |
| POST | /api/quizzes/{id}/submit | student | auto-graded, one attempt, timer enforced |
| GET | /api/quizzes/{id}/analytics | lecturer, admin | per-student and per-question stats |
| POST | /api/admin/users, /courses, /enrollments | admin | enter real data (also via CSV, see README) |
| POST | /api/admin/recompute-risk | admin | recompute current term |

## How scores are computed
* **Failure probability** (0-100): logistic model over midterm, lab, assignment submission, LMS engagement, attendance (QR sessions, else
  baseline), quiz average and GPA. Each feature's contribution is its SHAP value (exact for a linear logit) -> `top_shap_reasons`.
* **Impact** (0-100): 20 + 25 if the course is offered once a year + 12 per course it blocks (max 3), x1.45 for final-year students, capped at 100.
* **Priority** = 100 * (p/100)^0.25 * (impact/100)^0.75. High >= 75, Medium >= 45, else Low.
* No gender, nationality or other demographic field exists anywhere in the schema.
* Attendance, quiz submissions and review actions recompute the affected student's risk immediately (`updated_risk`).
