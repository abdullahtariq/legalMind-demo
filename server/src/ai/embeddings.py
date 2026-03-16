"""
/*
File: embeddings.py
Purpose: Generates text embeddings using Gemini embedding API.
Key Features:
- Calls Gemini embedding endpoint for query/document text
- Returns numeric vector arrays for Qdrant indexing and search
Dependencies:
- Parent: services.indexing_service and ai.retriever
- Children: core.config
- External: httpx
*/
"""

from __future__ import annotations

from typing import Optional

import httpx

from src.core.config import Settings, get_settings


class GeminiEmbeddingsClient:
    """Simple Gemini embeddings API client."""

    def __init__(self, settings: Optional[Settings] = None) -> None:
        self.settings = settings or get_settings()

    def embed_text(self, text: str) -> list[float]:
        model_name = self.settings.gemini_embed_model.removeprefix("models/")
        endpoint = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{model_name}:embedContent"
        )
        payload = {"content": {"parts": [{"text": text}]}}
        headers = {"x-goog-api-key": self.settings.gemini_api_key}

        with httpx.Client(timeout=30.0) as client:
            response = client.post(endpoint, json=payload, headers=headers)
            response.raise_for_status()
            data = response.json()

        values = data.get("embedding", {}).get("values", [])
        return [float(value) for value in values]
