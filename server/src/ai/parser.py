"""
/*
File: parser.py
Purpose: Extracts text and page metadata from uploaded PDF documents.
Key Features:
- Parses PDF pages into plain text chunks
- Returns page-aware extraction results for citations
Dependencies:
- Parent: services.indexing_service
- Children: None
- External: pypdf
*/
"""

from __future__ import annotations

from dataclasses import dataclass

from pypdf import PdfReader


@dataclass
class ParsedPage:
    page_number: int
    text: str


@dataclass
class ParsedDocument:
    pages: list[ParsedPage]

    @property
    def page_count(self) -> int:
        return len(self.pages)


def parse_pdf_document(file_path: str) -> ParsedDocument:
    """Extract page-level text from a PDF file."""
    reader = PdfReader(file_path)
    pages: list[ParsedPage] = []

    for index, page in enumerate(reader.pages, start=1):
        text = (page.extract_text() or "").strip()
        if text:
            pages.append(ParsedPage(page_number=index, text=text))

    return ParsedDocument(pages=pages)
