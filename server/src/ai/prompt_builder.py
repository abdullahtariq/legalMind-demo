"""
/*
File: prompt_builder.py
Purpose: Assembles the final LLM prompt with retrieved legal context.
Key Features:
- Formats retrieved chunks into concise context block
- Builds stable instruction template for legal assistant answers
Dependencies:
- Parent: services.rag_service and services.chat_service
- Children: ai.retriever
- External: None
*/
"""

from __future__ import annotations

from src.ai.retriever import RetrievedChunk


def build_prompt(user_prompt: str, retrieved_chunks: list[RetrievedChunk]) -> str:
    """Build final model prompt with retrieved evidence."""
    if not retrieved_chunks:
        context_block = "No document context was retrieved."
    else:
        lines = []
        for chunk in retrieved_chunks:
            lines.append(
                f"[doc={chunk.document_id} file={chunk.filename} page={chunk.page_number} chunk={chunk.chunk_index}] {chunk.snippet}"
            )
        context_block = "\n".join(lines)

    return (
        "You are LegalMind, an enterprise legal AI assistant.\n"
        "Use only the provided context for factual document claims.\n"
        "If context is insufficient, say so clearly.\n\n"
        f"User question:\n{user_prompt}\n\n"
        f"Retrieved context:\n{context_block}\n\n"
        "Answer with practical legal-review guidance and clear caveats."
    )
