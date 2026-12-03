from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import User
from ..security import get_current_user
from ..services import advisor

router = APIRouter(prefix="/api/advisor", tags=["advisor"])


class ChatIn(BaseModel):
    student_id: str
    question: str


@router.post("/chat")
def chat(body: ChatIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if not body.question.strip():
        raise HTTPException(400, "Please enter a question for the AI Academic Advisor.")
    sid = user.id if user.role == "student" else body.student_id
    student = db.get(User, sid)
    if not student or student.role != "student":
        raise HTTPException(404, f"Student {sid} not found.")
    return advisor.answer(db, student, body.question.strip())
