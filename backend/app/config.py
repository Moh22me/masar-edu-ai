import os
from datetime import date
from pathlib import Path


def _load_dotenv() -> None:
    env_file = Path(__file__).resolve().parent.parent / ".env"
    if not env_file.exists():
        return
    for line in env_file.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip())


_load_dotenv()


class Settings:
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./masar.db")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "masar-dev-secret-change-me-please-0123456789")
    ACCESS_TOKEN_EXPIRE_HOURS: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_HOURS", "12"))
    CORS_ORIGINS: list[str] = [
        o.strip()
        for o in os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")
        if o.strip()
    ]
    CURRENT_TERM: str = os.getenv("CURRENT_TERM", "Fall 2026")
    TERM_START_DATE: date = date.fromisoformat(os.getenv("TERM_START_DATE", "2026-09-20"))
    AUTO_SEED_DEMO: bool = os.getenv("AUTO_SEED_DEMO", "true").lower() in ("1", "true", "yes")
    DEMO_PASSWORD: str = "masar-demo-2026"
    # The frontend's "demo role" quick-switch cards send a fixed fake token (masar-demo-jwt.<role>.2026).
    # Accepting it is convenient for demos but is a backdoor: it is ON only when demo seeding is on.
    ALLOW_DEMO_TOKENS: bool = os.getenv("ALLOW_DEMO_TOKENS", os.getenv("AUTO_SEED_DEMO", "true")).lower() in ("1", "true", "yes")
    LLM_API_KEY: str = os.getenv("LLM_API_KEY", "")
    LLM_BASE_URL: str = os.getenv("LLM_BASE_URL", "https://api.openai.com/v1")
    LLM_MODEL: str = os.getenv("LLM_MODEL", "gpt-4o-mini")


settings = Settings()
