"""
/*
File: permissions.py
Purpose: Defines centralized RBAC permission checks.
Key Features:
- Enforces admin and feature-level access by role
- Provides explicit allow lists for upload/chat operations
Dependencies:
- Parent: core.deps and route dependencies
- Children: db.models.user
- External: FastAPI
*/
"""

from __future__ import annotations

from fastapi import HTTPException, status

from src.db.models.user import User, UserRole

UPLOAD_ALLOWED_ROLES = {UserRole.ADMIN, UserRole.PARTNER}
CHAT_ALLOWED_ROLES = {UserRole.ADMIN, UserRole.PARTNER, UserRole.ASSOCIATE}


def ensure_user_is_active(user: User) -> None:
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="User account is inactive.")


def ensure_admin(user: User) -> None:
    if user.role != UserRole.ADMIN:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin role required.")


def ensure_upload_access(user: User) -> None:
    if user.role not in UPLOAD_ALLOWED_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Upload permission denied.")


def ensure_chat_access(user: User) -> None:
    if user.role not in CHAT_ALLOWED_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Chat permission denied.")
