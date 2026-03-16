"""
/*
File: rag_service.py
Purpose: Coordinates retrieval and prompt preparation for chat requests.
Key Features:
- Retrieves relevant chunks from vector store
- Builds prompt and citation payloads for chat streaming
Dependencies:
- Parent: services.chat_service and services.indexing_service
- Children: ai.prompt_builder, ai.retriever
- External: None
*/
"""

from __future__ import annotations

import uuid

from src.ai.prompt_builder import build_prompt
from src.ai.retriever import QdrantRetriever, RetrievedChunk
from src.schemas.chat import CitationPayload


class RagService:
    """Service that provides retrieval context and citations."""

    def __init__(self) -> None:
        self.retriever = QdrantRetriever()

    def retrieve(self, prompt: str, document_ids: list[str]) -> list[RetrievedChunk]:
        return self.retriever.search(query=prompt, document_ids=document_ids)

    def build_chat_prompt(self, prompt: str, chunks: list[RetrievedChunk]) -> str:
        return build_prompt(prompt, chunks)

    def build_citations(self, chunks: list[RetrievedChunk]) -> list[CitationPayload]:
        citations: list[CitationPayload] = []
        for chunk in chunks:
            citations.append(
                CitationPayload(
                    citation_id=str(uuid.uuid4()),
                    document_id=chunk.document_id,
                    filename=chunk.filename,
                    page_number=chunk.page_number,
                    chunk_index=chunk.chunk_index,
                    snippet=chunk.snippet,
                )
            )
        return citations
