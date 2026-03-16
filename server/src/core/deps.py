"""
/*
File: deps.py
Purpose: Provides shared FastAPI dependency helpers.
Key Features:
- Resolves authenticated current user from Auth0 bearer token
- Exposes reusable RBAC-gated dependencies for routes
Dependencies:
- Parent: API route layer
- Children: core.permissions, db.session, services.auth_service, services.audit_service
- External: FastAPI
*/
"""

from __future__ import annotations

import logging
from typing import Optional

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from src.core.permissions import ensure_admin, ensure_chat_access, ensure_upload_access, ensure_user_is_active
from src.db.models.user import User
from src.db.session import get_db_session
from src.services.audit_service import AuditService
from src.services.auth_service import AuthService

http_bearer = HTTPBearer(auto_error=False)
logger = logging.getLogger(__name__)


def _mask_token(token: str) -> str:
    return f"{token[:12]}...({len(token)})" if token else "<empty>"


def get_db() -> Session:
    yield from get_db_session()


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(http_bearer),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None:
        logger.info("[Auth] Missing bearer token on authenticated route")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing bearer token.")

    logger.info("[Auth] Received bearer token for authentication token=%s", _mask_token(credentials.credentials))
    identity = AuthService.validate_identity_from_token(credentials.credentials)
    logger.info("[Auth] Token validated auth0_user_id=%s email=%s", identity.auth0_user_id, identity.email)
    user = AuthService.sync_user_from_identity(db, identity)
    logger.info("[Auth] Local user synced user_id=%s auth0_user_id=%s role=%s", str(user.id), user.auth0_user_id, str(user.role))
    ensure_user_is_active(user)
    return user


def require_authenticated_user(user: User = Depends(get_current_user)) -> User:
    return user


def require_admin(
    request: Request,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> User:
    try:
        ensure_admin(user)
        return user
    except HTTPException:
        AuditService(db).log(
            user=user,
            action="access denied",
            resource_type="admin",
            resource_id=None,
            status="denied",
            ip_address=request.client.host if request.client else None,
            details_json={"reason": "admin role required"},
        )
        raise


def require_upload_access(
    request: Request,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> User:
    try:
        ensure_upload_access(user)
        return user
    except HTTPException:
        AuditService(db).log(
            user=user,
            action="access denied",
            resource_type="documents",
            resource_id=None,
            status="denied",
            ip_address=request.client.host if request.client else None,
            details_json={"reason": "upload permission denied"},
        )
        raise


def require_chat_access(
    request: Request,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> User:
    try:
        ensure_chat_access(user)
        return user
    except HTTPException:
        AuditService(db).log(
            user=user,
            action="access denied",
            resource_type="chat",
            resource_id=None,
            status="denied",
            ip_address=request.client.host if request.client else None,
            details_json={"reason": "chat permission denied"},
        )
        raise
