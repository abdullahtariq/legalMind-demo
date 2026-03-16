"""
/*
File: document_service.py
Purpose: Handles document metadata lifecycle and access-scoped queries.
Key Features:
- Stores upload metadata and enforces visibility rules by role
- Returns document status/progress payloads for frontend polling
Dependencies:
- Parent: documents route and indexing service
- Children: db.models.document, db.models.user, utils.file_storage
- External: FastAPI, SQLAlchemy
*/
"""

from __future__ import annotations

from pathlib import Path
from typing import Optional

from fastapi import HTTPException, UploadFile, status
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from src.core.config import get_settings
from src.db.models.document import Document, DocumentStatus
from src.db.models.user import User, UserRole
from src.utils.file_storage import save_upload_file
from src.utils.timestamps import utc_now

STATUS_PROGRESS_MAP = {
    DocumentStatus.UPLOADED: 25,
    DocumentStatus.PROCESSING: 70,
    DocumentStatus.INDEXED: 90,
    DocumentStatus.READY: 100,
    DocumentStatus.FAILED: 100,
}


class DocumentService:
    """Business logic for document CRUD-like operations."""

    def __init__(self, db: Session) -> None:
        self.db = db
        self.settings = get_settings()

    def upload_document(self, user: User, upload_file: UploadFile) -> Document:
        if (upload_file.content_type or "").lower() != "application/pdf":
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only PDF files are supported.")

        storage_path = save_upload_file(upload_file, self.settings.upload_dir)
        filename = storage_path.split("/")[-1]

        upload_file.file.seek(0)
        file_bytes = upload_file.file.read()

        document = Document(
            owner_user_id=user.id,
            filename=filename,
            original_filename=upload_file.filename or filename,
            mime_type=upload_file.content_type or "application/pdf",
            file_size=len(file_bytes),
            storage_path=storage_path,
            status=DocumentStatus.UPLOADED,
            uploaded_at=utc_now(),
        )
        self.db.add(document)
        self.db.commit()
        self.db.refresh(document)
        return document

    def list_documents(self, user: User) -> list[Document]:
        query = select(Document)
        if user.role == UserRole.ASSOCIATE:
            query = query.where(Document.owner_user_id == user.id)
        query = query.order_by(desc(Document.uploaded_at))
        return list(self.db.scalars(query).all())

    def get_document_for_user(self, user: User, document_id: str) -> Document:
        document = self.db.scalar(select(Document).where(Document.id == document_id))
        if document is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found.")

        if user.role == UserRole.ASSOCIATE and document.owner_user_id != user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Document access denied.")

        return document

    def update_status(
        self,
        document_id: str,
        status_value: DocumentStatus,
        *,
        page_count: Optional[int] = None,
        indexed_at=None,
    ) -> Document:
        document = self.db.scalar(select(Document).where(Document.id == document_id))
        if document is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found.")

        document.status = status_value
        if page_count is not None:
            document.page_count = page_count
        if indexed_at is not None:
            document.indexed_at = indexed_at

        self.db.commit()
        self.db.refresh(document)
        return document

    def delete_document_for_user(self, user: User, document_id: str) -> Document:
        document = self.get_document_for_user(user, document_id)
        file_path = Path(document.storage_path)
        self.db.delete(document)
        self.db.commit()

        try:
            if file_path.exists():
                file_path.unlink()
        except OSError:
            pass

        return document

    @staticmethod
    def progress_for_status(status_value: DocumentStatus) -> int:
        return STATUS_PROGRESS_MAP.get(status_value, 0)
