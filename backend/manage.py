#!/usr/bin/env python
"""Management CLI.  Examples:
  python manage.py seed-demo            # load demo data (only if DB is empty)
  python manage.py reset-db             # DROP everything and recreate empty tables
  python manage.py create-user --email a@b.edu --name "Dr X" --role admin --password secret
  python manage.py import-csv users data/templates/users.csv
  python manage.py import-csv courses data/templates/courses.csv
  python manage.py import-csv enrollments data/templates/enrollments.csv
  python manage.py ingest-docs data/docs/bylaw.txt --title "Credit-Hour Bylaw"
  python manage.py recompute            # recompute risk for the current term
"""
import argparse
import csv
import re
import sys
from pathlib import Path

from sqlalchemy import delete, func, select

from app.database import Base, SessionLocal, engine, init_db
from app.models import KnowledgeChunk, User
from app.services import risk as R
from app.services.data import upsert_course, upsert_enrollment, upsert_user


def _num(v):
    v = (v or "").strip()
    return float(v) if v else None


def import_csv(kind: str, path: str) -> int:
    n = 0
    with SessionLocal() as db, open(path, newline="", encoding="utf-8-sig") as fh:
        for row in csv.DictReader(fh):
            row = {k.strip(): (v or "").strip() for k, v in row.items() if k}
            if kind == "users":
                for k in ("academic_year", "credits_completed", "credits_remaining"):
                    row[k] = int(row[k]) if row.get(k) else None
                row["gpa"] = _num(row.get("gpa"))
                upsert_user(db, row)
            elif kind == "courses":
                row["is_once_a_year"] = row.get("is_once_a_year", "").lower() in ("1", "true", "yes")
                row["prerequisite_codes"] = [c.strip() for c in row.get("prerequisite_codes", "").split(";") if c.strip()]
                upsert_course(db, row)
            elif kind == "enrollments":
                upsert_enrollment(db, row)
            n += 1
        db.commit()
        if kind == "enrollments":
            R.recompute_all(db)
    return n


def ingest(path: str, title: str | None) -> int:
    p = Path(path)
    if p.suffix.lower() == ".pdf":
        try:
            from pypdf import PdfReader
        except ImportError:
            sys.exit("PDF support needs: pip install pypdf   (or convert the PDF to .txt)")
        pages = [(pg.extract_text() or "") for pg in PdfReader(str(p)).pages]
    else:
        pages = p.read_text(encoding="utf-8").split("\f")
    title = title or p.stem
    n = 0
    with SessionLocal() as db:
        for pno, text in enumerate(pages, 1):
            for para in re.split(r"\n\s*\n", text):
                para = " ".join(para.split())
                if len(para) < 40:
                    continue
                db.add(KnowledgeChunk(document_title=title, page_number=pno, section=None, text=para[:1200]))
                n += 1
        db.commit()
    return n


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("seed-demo")
    sub.add_parser("reset-db")
    sub.add_parser("recompute")
    cu = sub.add_parser("create-user")
    for a in ("email", "name", "role", "password"):
        cu.add_argument(f"--{a}", required=True)
    cu.add_argument("--department", default="")
    ic = sub.add_parser("import-csv")
    ic.add_argument("kind", choices=["users", "courses", "enrollments"])
    ic.add_argument("path")
    ig = sub.add_parser("ingest-docs")
    ig.add_argument("path")
    ig.add_argument("--title")
    a = ap.parse_args()

    if a.cmd == "reset-db":
        Base.metadata.drop_all(bind=engine)
        init_db()
        print("Database reset (empty).")
        return
    init_db()
    if a.cmd == "seed-demo":
        from app.seed import seed_demo
        with SessionLocal() as db:
            if db.scalar(select(func.count()).select_from(User)):
                sys.exit("Database is not empty. Run `python manage.py reset-db` first.")
            seed_demo(db)
        print("Demo data loaded. All demo accounts use the password in README.")
    elif a.cmd == "recompute":
        with SessionLocal() as db:
            print("Recomputed enrollments:", R.recompute_all(db))
    elif a.cmd == "create-user":
        with SessionLocal() as db:
            u = upsert_user(db, dict(email=a.email, full_name=a.name, role=a.role, password=a.password, department=a.department))
            db.commit()
            print("User saved:", u.id, u.email, u.role)
    elif a.cmd == "import-csv":
        print("Imported rows:", import_csv(a.kind, a.path))
    elif a.cmd == "ingest-docs":
        print("Chunks added:", ingest(a.path, a.title))


if __name__ == "__main__":
    main()
