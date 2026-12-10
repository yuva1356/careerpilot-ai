from fastapi import APIRouter, Depends
from app.schemas.auth import UserResponse
from app.api.deps import get_current_user
from app.schemas.coach import (
    CoachConversationResponse,
    SendMessageRequest,
)
from app.services.coach_service import coach_service

router = APIRouter()


@router.get("/conversation", response_model=CoachConversationResponse, summary="Get active conversation with AI Career Coach")
async def get_conversation(current_user: UserResponse = Depends(get_current_user)):
    return await coach_service.get_or_create_conversation(current_user)


@router.post("/message", response_model=CoachConversationResponse, summary="Send message to AI Career Coach")
async def send_coach_message(
    payload: SendMessageRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    return await coach_service.send_message(
        user=current_user,
        user_message_text=payload.message,
        context_mode=payload.context_mode or "general",
    )


@router.post("/clear", response_model=CoachConversationResponse, summary="Clear conversation history with AI Career Coach")
async def clear_conversation(current_user: UserResponse = Depends(get_current_user)):
    return await coach_service.clear_conversation(current_user)
