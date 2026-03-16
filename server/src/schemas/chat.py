"""
/*
File: chat.py
Purpose: Defines chat request and citation data schemas.
Key Features:
- Chat stream request payload model
- Citation payload schema for streamed responses
Dependencies:
- Parent: chat route and chat service
- Children: None
- External: Pydantic
*/
"""

from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, Field


class ChatStreamRequest(BaseModel):
    threadId: Optional[str] = None
    prompt: str = Field(min_length=1)
    activeDocumentIds: list[str] = Field(default_factory=list)


class CitationPayload(BaseModel):
    citation_id: str
    document_id: str
    filename: str
    page_number: int
    chunk_index: int
    snippet: str
