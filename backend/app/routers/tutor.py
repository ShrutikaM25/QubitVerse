from fastapi import APIRouter

from app.models.schemas import TutorChatRequest, TutorChatResponse
from app.services.tutor_service import generate_tutor_reply

router = APIRouter(tags=["tutor"])


@router.post("/tutor/chat", response_model=TutorChatResponse)
async def tutor_chat(request: TutorChatRequest):
    reply, suggestions = await generate_tutor_reply(request.messages, request.context)
    return TutorChatResponse(reply=reply, suggestions=suggestions)
