"""
/*
File: document.py
Purpose: Defines schemas for document upload and metadata endpoints.
Key Features:
- Upload accepted and status response models
- Document metadata response payloads
Dependencies:
- Parent: documents route and document service
- Children: None
- External: Pydantic
*/
"""

from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class DocumentUploadResponse(BaseModel):
    documentId: str
    status: str


class DocumentStatusResponse(BaseModel):
    documentId: str
    status: str
    progress: int
    errorMessage: Optional[str] = None


class DocumentResponse(BaseModel):
    id: str
    owner_user_id: str
    filename: str
    original_filename: str
    mime_type: str
    file_size: int
    status: str
    page_count: Optional[int]
    uploaded_at: datetime
    indexed_at: Optional[datetime]


class DocumentListResponse(BaseModel):
    documents: list[DocumentResponse]
