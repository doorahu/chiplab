from fastapi import APIRouter
from pydantic import BaseModel

from app.services.ai_service import review_code, ask_question

router = APIRouter()


class ReviewRequest(BaseModel):
    code: str
    problem_id: str
    error_message: str = ""
    stdout: str = ""


class QuestionRequest(BaseModel):
    question: str
    context: str = ""


@router.post("/review")
async def code_review(req: ReviewRequest):
    result = await review_code(req.code, req.problem_id, req.error_message, req.stdout)
    return {"review": result}


@router.post("/ask")
async def ai_ask(req: QuestionRequest):
    answer = await ask_question(req.question, req.context)
    return {"answer": answer}
