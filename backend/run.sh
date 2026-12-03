#!/usr/bin/env bash
# One-command start (Linux/macOS/Git-Bash): creates a venv, installs deps, starts the API on :8000
set -e
cd "$(dirname "$0")"
[ -d .venv ] || python3 -m venv .venv
. .venv/bin/activate
pip install -q -r requirements.txt
[ -f .env ] || cp .env.example .env
exec uvicorn app.main:app --reload --port 8000
