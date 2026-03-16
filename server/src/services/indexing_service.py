"""
/*
File: indexing_service.py
Purpose: Runs background document indexing pipeline for RAG.
Key Features:
- Parses, chunks, embeds, and upserts document vectors to Qdrant
- Updates document statuses and writes indexing audit events
Dependencies:
- Parent: documents route background task
- Children: ai.chunker, ai.embeddings, ai.parser, ai.retriever, db.session, services.document_service, services.audit_service
- External: qdrant-client
*/
"""

from __future__ import annotations

import uuid

from qdrant_client.models import PointStruct
from sqlalchemy import select

from src.ai.chunker import chunk_document
from src.ai.embeddings import GeminiEmbeddingsClient
from src.ai.parser import parse_pdf_document
from src.ai.retriever import QdrantRetriever
from src.db.models.document import Document, DocumentStatus
from src.db.models.user import User
from src.db.session import SessionLocal
from src.services.audit_service import AuditService
from src.services.document_service import DocumentService
from src.utils.timestamps import utc_now


class IndexingService:
    """Background indexing workflow for uploaded documents."""

    def __init__(self) -> None:
        self.embeddings = GeminiEmbeddingsClient()
        self.retriever = QdrantRetriever()

    def process_document(self, document_id: str, actor_user_id: str) -> None:
        db = SessionLocal()
        try:
            document_service = DocumentService(db)
            audit_service = AuditService(db)
            actor = db.scalar(select(User).where(User.id == actor_user_id))
            document = db.scalar(select(Document).where(Document.id == document_id))

            if document is None:
                return

            document_service.update_status(document_id, DocumentStatus.PROCESSING)

            parsed = parse_pdf_document(document.storage_path)
            chunks = chunk_document(parsed)
            vectors = [self.embeddings.embed_text(chunk.text) for chunk in chunks]
            non_empty_vectors = [vector for vector in vectors if vector]

            if non_empty_vectors:
                self.retriever.ensure_collection(vector_size=len(non_empty_vectors[0]))

            points: list[PointStruct] = []
            for chunk, vector in zip(chunks, vectors):
                if not vector:
                    continue
                points.append(
                    PointStruct(
                        id=str(uuid.uuid4()),
                        vector=vector,
                        payload={
                            "document_id": document.id,
                            "filename": document.original_filename,
                            "page_number": chunk.page_number,
                            "chunk_index": chunk.chunk_index,
                            "snippet": chunk.text,
                        },
                    )
                )

            self.retriever.upsert_chunks(points)

            document_service.update_status(document_id, DocumentStatus.INDEXED, page_count=parsed.page_count, indexed_at=utc_now())
            document_service.update_status(document_id, DocumentStatus.READY)

            audit_service.log(
                user=actor,
                action="indexing completed",
                resource_type="document",
                resource_id=document_id,
                status="success",
                details_json={"chunks": len(chunks), "page_count": parsed.page_count},
            )
        except Exception as exc:  # pragma: no cover - background fault handling
            document = db.scalar(select(Document).where(Document.id == document_id))
            actor = db.scalar(select(User).where(User.id == actor_user_id))
            if document is not None:
                document.status = DocumentStatus.FAILED
                db.commit()
            AuditService(db).log(
                user=actor,
                action="indexing failed",
                resource_type="document",
                resource_id=document_id,
                status="failed",
                details_json={"error": str(exc)},
            )
        finally:
            db.close()
