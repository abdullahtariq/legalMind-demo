"""
/*
File: chat.py
Purpose: Exposes chat SSE endpoint backed by RAG and Gemini.
Key Features:
- Validates chat access and streams SSE events
- Returns token, citation, done, and error event types
Dependencies:
- Parent: main router registration
- Children: core.deps, schemas.chat, services.chat_service
- External: FastAPI
*/
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from src.core.deps import get_db, require_chat_access
from src.db.models.user import User
from src.schemas.chat import ChatStreamRequest
from src.services.chat_service import ChatService

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("/stream")
async def stream_chat(
    payload: ChatStreamRequest,
    request: Request,
    current_user: User = Depends(require_chat_access),
    db: Session = Depends(get_db),
) -> StreamingResponse:
    service = ChatService(db)
    generator = service.stream_chat(
        user=current_user,
        input_data=payload,
        client_ip=request.client.host if request.client else None,
    )
    return StreamingResponse(generator, media_type="text/event-stream")
