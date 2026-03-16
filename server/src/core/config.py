"""
/*
File: config.py
Purpose: Defines validated environment-based backend settings.
Key Features:
- Loads application configuration from environment
- Performs fail-fast validation for critical values
Dependencies:
- Parent: main app bootstrap and core services
- Children: None
- External: pydantic-settings
*/
"""

from __future__ import annotations

from functools import lru_cache

from pydantic import Field, ValidationError, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

from typing import Optional

class Settings(BaseSettings):
    """Application settings loaded from environment."""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "LegalMind Backend"
    environment: str = "development"
    api_prefix: str = ""

    database_url: str = Field(..., alias="DATABASE_URL")

    auth0_domain: str = Field(..., alias="AUTH0_DOMAIN")
    auth0_audience: str = Field(..., alias="AUTH0_AUDIENCE")
    auth0_issuer: str = Field(..., alias="AUTH0_ISSUER")

    gemini_api_key: str = Field(..., alias="GEMINI_API_KEY")
    gemini_model: str = Field("gemini-2.5-flash", alias="GEMINI_MODEL")
    gemini_embed_model: str = Field("gemini-embedding-001", alias="GEMINI_EMBED_MODEL")

    qdrant_url: str = Field(..., alias="QDRANT_URL")
    qdrant_api_key: Optional[str] = Field(default=None, alias="QDRANT_API_KEY")
    qdrant_collection: str = Field("legalmind_chunks", alias="QDRANT_COLLECTION")

    upload_dir: str = Field("./storage/uploads", alias="UPLOAD_DIR")
    cors_origins: str = Field("http://localhost:5173", alias="CORS_ORIGINS")

    @field_validator(
        "database_url",
        "auth0_domain",
        "auth0_audience",
        "auth0_issuer",
        "gemini_api_key",
        "qdrant_url",
        mode="before",
    )
    @classmethod
    def validate_non_empty(cls, value: str) -> str:
        if not value or not str(value).strip():
            raise ValueError("Setting must not be empty.")
        return str(value).strip()

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def auth0_jwks_url(self) -> str:
        return f"https://{self.auth0_domain}/.well-known/jwks.json"


def _build_settings() -> Settings:
    try:
        return Settings()
    except ValidationError as exc:  # pragma: no cover - startup configuration failure
        raise RuntimeError(f"Invalid backend configuration: {exc}") from exc


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Get cached validated settings."""
    return _build_settings()
