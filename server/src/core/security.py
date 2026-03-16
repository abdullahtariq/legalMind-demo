"""
/*
File: security.py
Purpose: Provides Auth0 JWT validation utilities.
Key Features:
- Fetches and caches JWKS keys
- Validates bearer tokens and extracts identity claims
Dependencies:
- Parent: core.deps and services.auth_service
- Children: core.config
- External: jwt, httpx
*/
"""

from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache
from typing import Any, Optional

import httpx
import jwt
from fastapi import HTTPException, status
from jwt import PyJWKClient

from src.core.config import Settings, get_settings


@dataclass
class TokenIdentity:
    """Normalized user identity extracted from validated access token."""

    auth0_user_id: str
    email: Optional[str]
    full_name: str


@lru_cache(maxsize=1)
def _jwks_client(jwks_url: str) -> PyJWKClient:
    return PyJWKClient(jwks_url)


def validate_auth0_token(token: str, settings: Optional[Settings] = None) -> dict[str, Any]:
    """Validate Auth0 JWT and return claims payload."""
    cfg = settings or get_settings()

    try:
        signing_key = _jwks_client(cfg.auth0_jwks_url).get_signing_key_from_jwt(token)
        payload = jwt.decode(
            token,
            signing_key.key,
            algorithms=["RS256"],
            audience=cfg.auth0_audience,
            issuer=cfg.auth0_issuer,
        )
        return payload
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired access token.",
        ) from exc


def extract_identity_from_payload(payload: dict[str, Any]) -> TokenIdentity:
    """Extract required identity fields from validated JWT claims."""
    auth0_user_id = str(payload.get("sub") or "").strip()
    raw_email = str(payload.get("email") or "").strip().lower()
    email = raw_email or None
    full_name = str(payload.get("name") or payload.get("nickname") or auth0_user_id).strip()

    if not auth0_user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token is missing required identity claims.",
        )

    return TokenIdentity(auth0_user_id=auth0_user_id, email=email, full_name=full_name)


def fetch_auth0_jwks(settings: Optional[Settings] = None) -> dict[str, Any]:
    """Fetch JWKS document for diagnostics and warm-up workflows."""
    cfg = settings or get_settings()
    with httpx.Client(timeout=10.0) as client:
        response = client.get(cfg.auth0_jwks_url)
        response.raise_for_status()
        return response.json()


def fetch_auth0_userinfo(token: str, settings: Optional[Settings] = None) -> dict[str, Any]:
    """Fetch Auth0 userinfo using the current access token."""
    cfg = settings or get_settings()
    userinfo_url = f"{cfg.auth0_issuer.rstrip('/')}/userinfo"

    with httpx.Client(timeout=10.0) as client:
        response = client.get(userinfo_url, headers={"Authorization": f"Bearer {token}"})
        response.raise_for_status()
        payload = response.json()

    if not isinstance(payload, dict):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Auth0 userinfo payload.",
        )

    return payload
