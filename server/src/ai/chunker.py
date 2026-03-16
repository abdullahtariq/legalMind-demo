"""
/*
File: chunker.py
Purpose: Splits parsed document text into retrieval-friendly chunks.
Key Features:
- Builds fixed-size text chunks with overlap
- Preserves source page number and chunk order metadata
Dependencies:
- Parent: services.indexing_service and services.rag_service
- Children: ai.parser
- External: None
*/
"""

from __future__ import annotations

from dataclasses import dataclass

from src.ai.parser import ParsedDocument


@dataclass
class TextChunk:
    chunk_index: int
    page_number: int
    text: str


def chunk_document(parsed_document: ParsedDocument, max_chars: int = 800, overlap_chars: int = 120) -> list[TextChunk]:
    """Split parsed pages into overlapping fixed-size chunks."""
    chunks: list[TextChunk] = []
    chunk_index = 0

    for page in parsed_document.pages:
        text = page.text.strip()
        if not text:
            continue

        start = 0
        while start < len(text):
            end = min(start + max_chars, len(text))
            snippet = text[start:end].strip()
            if snippet:
                chunks.append(TextChunk(chunk_index=chunk_index, page_number=page.page_number, text=snippet))
                chunk_index += 1
            if end == len(text):
                break
            start = max(0, end - overlap_chars)

    return chunks
