import os
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
_tmp = tempfile.mkdtemp()
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp}/test.db"
os.environ["AUTO_SEED_DEMO"] = "true"

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as c:
        yield c


PW = "masar-demo-2026"
EMAILS = {"student": "youssef.elsayed@fci.zu.edu.eg", "advisor": "mona.abdelrahman@fci.zu.edu.eg",
          "lecturer": "tarek.mansour@fci.zu.edu.eg", "admin": "dean.office@fci.zu.edu.eg"}


@pytest.fixture(scope="session")
def auth(client):
    out = {}
    for role, email in EMAILS.items():
        r = client.post("/api/auth/login", json={"email": email, "password": PW})
        assert r.status_code == 200, r.text
        out[role] = {"Authorization": f"Bearer {r.json()['access_token']}"}
    return out
