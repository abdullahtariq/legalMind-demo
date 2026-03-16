"""
/*
File: retriever.py
Purpose: Retrieves relevant indexed chunks from Qdrant for chat queries.
Key Features:
- Performs vector similarity search by query embedding
- Returns chunk payloads with citation metadata
Dependencies:
- Parent: services.rag_service
- Children: ai.embeddings, core.config
- External: qdrant-client
*/
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Optional

from qdrant_client import QdrantClient
from qdrant_client.models import Distance, FieldCondition, Filter, MatchAny, PointStruct, VectorParams

from src.ai.embeddings import GeminiEmbeddingsClient
from src.core.config import Settings, get_settings


@dataclass
class RetrievedChunk:
    document_id: str
    filename: str
    page_number: int
    chunk_index: int
    snippet: str
    score: float


class QdrantRetriever:
    """Qdrant-based retriever for indexed document chunks."""

    def __init__(self, settings: Optional[Settings] = None) -> None:
        self.settings = settings or get_settings()
        self.embeddings = GeminiEmbeddingsClient(self.settings)
        self.client = QdrantClient(url=self.settings.qdrant_url, api_key=self.settings.qdrant_api_key)

    def ensure_collection(self, vector_size: int) -> None:
        collection_name = self.settings.qdrant_collection
        collections = self.client.get_collections().collections
        existing_names = {collection.name for collection in collections}
        if collection_name not in existing_names:
            self.client.create_collection(
                collection_name=collection_name,
                vectors_config=VectorParams(size=vector_size, distance=Distance.COSINE),
            )

    def upsert_chunks(self, points: list[PointStruct]) -> None:
        if not points:
            return
        self.client.upsert(collection_name=self.settings.qdrant_collection, points=points)

    def search(self, query: str, document_ids: list[str], limit: int = 6) -> list[RetrievedChunk]:
        query_vector = self.embeddings.embed_text(query)
        if not query_vector:
            return []

        filter_payload: Optional[Filter] = None
        if document_ids:
            filter_payload = Filter(
                must=[
                    FieldCondition(
                        key="document_id",
                        match=MatchAny(any=document_ids),
                    )
                ]
            )

        hits = self.client.search(
            collection_name=self.settings.qdrant_collection,
            query_vector=query_vector,
            limit=limit,
            query_filter=filter_payload,
        )

        results: list[RetrievedChunk] = []
        for hit in hits:
            payload = hit.payload or {}
            results.append(
                RetrievedChunk(
                    document_id=str(payload.get("document_id", "")),
                    filename=str(payload.get("filename", "")),
                    page_number=int(payload.get("page_number", 1)),
                    chunk_index=int(payload.get("chunk_index", 0)),
                    snippet=str(payload.get("snippet", "")),
                    score=float(hit.score),
                )
            )
        return results
