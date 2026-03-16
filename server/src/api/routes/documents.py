"""
/*
File: documents.py
Purpose: Exposes document upload and metadata/status endpoints.
Key Features:
- Accepts PDF uploads and starts background indexing
- Returns access-scoped document lists and status payloads
Dependencies:
- Parent: main router registration
- Children: core.deps, schemas.document, services.document_service, services.indexing_service, services.audit_service
- External: FastAPI
*/
"""

from __future__ import annotations

from pathlib import Path

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, Response, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from src.core.deps import get_db, require_authenticated_user, require_upload_access
from src.db.models.user import User
from src.schemas.document import (
    DocumentListResponse,
    DocumentResponse,
    DocumentStatusResponse,
    DocumentUploadResponse,
)
from src.services.audit_service import AuditService
from src.services.document_service import DocumentService
from src.services.indexing_service import IndexingService

router = APIRouter(prefix="/documents", tags=["documents"])
indexing_service = IndexingService()


@router.post("/upload", response_model=DocumentUploadResponse, status_code=202)
def upload_document(
    background_tasks: BackgroundTasks,
    request: Request,
    file: UploadFile,
    current_user: User = Depends(require_upload_access),
    db: Session = Depends(get_db),
) -> DocumentUploadResponse:
    document_service = DocumentService(db)
    audit_service = AuditService(db)

    audit_service.log(
        user=current_user,
        action="upload started",
        resource_type="document",
        status="started",
        details_json={"filename": file.filename},
        ip_address=request.client.host if request.client else None,
    )

    document = document_service.upload_document(current_user, file)

    audit_service.log(
        user=current_user,
        action="upload completed",
        resource_type="document",
        resource_id=document.id,
        status="success",
        details_json={"filename": document.original_filename, "size": document.file_size},
        ip_address=request.client.host if request.client else None,
    )

    background_tasks.add_task(indexing_service.process_document, document.id, current_user.id)

    return DocumentUploadResponse(documentId=document.id, status="uploading")


@router.get("", response_model=DocumentListResponse)
def list_documents(
    current_user: User = Depends(require_authenticated_user),
    db: Session = Depends(get_db),
) -> DocumentListResponse:
    documents = DocumentService(db).list_documents(current_user)
    return DocumentListResponse(
        documents=[
            DocumentResponse(
                id=document.id,
                owner_user_id=document.owner_user_id,
                filename=document.filename,
                original_filename=document.original_filename,
                mime_type=document.mime_type,
                file_size=document.file_size,
                status=document.status.value,
                page_count=document.page_count,
                uploaded_at=document.uploaded_at,
                indexed_at=document.indexed_at,
            )
            for document in documents
        ]
    )


@router.get("/{document_id}", response_model=DocumentResponse)
def get_document(
    document_id: str,
    current_user: User = Depends(require_authenticated_user),
    db: Session = Depends(get_db),
) -> DocumentResponse:
    document = DocumentService(db).get_document_for_user(current_user, document_id)
    return DocumentResponse(
        id=document.id,
        owner_user_id=document.owner_user_id,
        filename=document.filename,
        original_filename=document.original_filename,
        mime_type=document.mime_type,
        file_size=document.file_size,
        status=document.status.value,
        page_count=document.page_count,
        uploaded_at=document.uploaded_at,
        indexed_at=document.indexed_at,
    )


@router.get("/{document_id}/status", response_model=DocumentStatusResponse)
def get_document_status(
    document_id: str,
    current_user: User = Depends(require_authenticated_user),
    db: Session = Depends(get_db),
) -> DocumentStatusResponse:
    document_service = DocumentService(db)
    document = document_service.get_document_for_user(current_user, document_id)

    error_message = "Indexing failed. Retry when ready." if document.status.value == "failed" else None
    return DocumentStatusResponse(
        documentId=document.id,
        status=document.status.value,
        progress=document_service.progress_for_status(document.status),
        errorMessage=error_message,
    )


@router.get("/{document_id}/file")
def get_document_file(
    document_id: str,
    current_user: User = Depends(require_authenticated_user),
    db: Session = Depends(get_db),
) -> FileResponse:
    document = DocumentService(db).get_document_for_user(current_user, document_id)
    file_path = Path(document.storage_path)
    if not file_path.exists():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document file not found.")

    return FileResponse(
        path=file_path,
        media_type=document.mime_type,
        filename=document.original_filename,
    )


@router.delete("/{document_id}", status_code=204)
def delete_document(
    document_id: str,
    request: Request,
    current_user: User = Depends(require_authenticated_user),
    db: Session = Depends(get_db),
) -> Response:
    document_service = DocumentService(db)
    audit_service = AuditService(db)

    document = document_service.get_document_for_user(current_user, document_id)
    document_service.delete_document_for_user(current_user, document_id)

    audit_service.log(
        user=current_user,
        action="document deleted",
        resource_type="document",
        resource_id=document_id,
        status="success",
        details_json={"filename": document.original_filename},
        ip_address=request.client.host if request.client else None,
    )

    return Response(status_code=204)
