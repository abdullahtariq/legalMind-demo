"""
/*
File: chat_service.py
Purpose: Handles chat retrieval, LLM response generation, and SSE events.
Key Features:
- Runs RAG flow and streams token/citation/done/error events
- Writes audit logs for chat submission and completion outcomes
Dependencies:
- Parent: api.routes.chat
- Children: services.audit_service, services.rag_service, utils.sse, core.config
- External: httpx
*/
"""

from __future__ import annotations

from collections.abc import AsyncGenerator
from typing import Optional

import httpx
from sqlalchemy.orm import Session

from src.core.config import get_settings
from src.db.models.user import User
from src.schemas.chat import ChatStreamRequest
from src.services.audit_service import AuditService
from src.services.rag_service import RagService
from src.utils.sse import format_sse_event


class ChatService:
    """Service to run chat streaming workflow."""

    def __init__(self, db: Session) -> None:
        self.db = db
        self.settings = get_settings()
        self.audit_service = AuditService(db)
        self.rag_service = RagService()

    def _generate_answer_text(self, prompt: str) -> str:
        endpoint = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{self.settings.gemini_model}:generateContent?key={self.settings.gemini_api_key}"
        )
        payload = {"contents": [{"parts": [{"text": prompt}]}]}

        with httpx.Client(timeout=60.0) as client:
            response = client.post(endpoint, json=payload)
            response.raise_for_status()
            data = response.json()

        candidates = data.get("candidates") or []
        if not candidates:
            return "I could not generate a response for this request."

        parts = candidates[0].get("content", {}).get("parts", [])
        text_parts = [part.get("text", "") for part in parts if isinstance(part, dict)]
        final_text = "".join(text_parts).strip()
        return final_text or "I could not generate a response for this request."

    async def stream_chat(
        self,
        *,
        user: User,
        input_data: ChatStreamRequest,
        client_ip: Optional[str],
    ) -> AsyncGenerator[str, None]:
        self.audit_service.log(
            user=user,
            action="chat query submitted",
            resource_type="chat",
            status="submitted",
            details_json={"thread_id": input_data.threadId, "prompt": input_data.prompt[:1000]},
            ip_address=client_ip,
        )

        try:
            retrieved_chunks = self.rag_service.retrieve(input_data.prompt, input_data.activeDocumentIds)
            final_prompt = self.rag_service.build_chat_prompt(input_data.prompt, retrieved_chunks)
            answer_text = self._generate_answer_text(final_prompt)

            for token in answer_text.split(" "):
                if token:
                    yield format_sse_event("token", {"token": f"{token} "})

            citations = [citation.model_dump() for citation in self.rag_service.build_citations(retrieved_chunks)]
            if citations:
                yield format_sse_event("citation", {"citations": citations})

            yield format_sse_event("done", {"done": True})

            self.audit_service.log(
                user=user,
                action="chat query completed",
                resource_type="chat",
                status="success",
                details_json={"citation_count": len(citations)},
                ip_address=client_ip,
            )
        except Exception as exc:
            self.audit_service.log(
                user=user,
                action="chat query completed",
                resource_type="chat",
                status="failed",
                details_json={"error": str(exc)},
                ip_address=client_ip,
            )
            yield format_sse_event("error", {"message": "Chat request failed.", "detail": str(exc)})
