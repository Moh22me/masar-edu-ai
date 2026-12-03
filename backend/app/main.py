from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import func, select

from .config import settings
from .database import SessionLocal, init_db
from .models import User
from .routers import admin, advisor, attendance, auth, interventions, quizzes, risk


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    if settings.AUTO_SEED_DEMO:
        with SessionLocal() as db:
            if not db.scalar(select(func.count()).select_from(User)):
                from .seed import seed_demo
                seed_demo(db)
    yield


app = FastAPI(title="Masar EDU AI API", version="1.0.0", lifespan=lifespan,
              description="Early-warning academic risk platform backend (FastAPI + SQLAlchemy).")
app.add_middleware(CORSMiddleware, allow_origins=settings.CORS_ORIGINS, allow_credentials=True,
                   allow_methods=["*"], allow_headers=["*"])


@app.exception_handler(RequestValidationError)
async def validation_handler(request: Request, exc: RequestValidationError):
    # The frontend reads a string `detail`; summarise pydantic errors into one.
    msg = "; ".join(f"{'.'.join(str(x) for x in e['loc'][1:])}: {e['msg']}" for e in exc.errors())
    return JSONResponse(status_code=422, content={"detail": f"Invalid request: {msg}"})


for r in (auth, risk, interventions, advisor, admin, attendance, quizzes):
    app.include_router(r.router)


@app.get("/api/health", tags=["meta"])
def health():
    return {"status": "ok", "term": settings.CURRENT_TERM}
