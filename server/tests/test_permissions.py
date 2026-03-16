"""
/*
File: test_permissions.py
Purpose: Verifies RBAC permission helpers for backend role checks.
Key Features:
- Confirms upload and chat permissions by role
- Confirms admin-only access enforcement
Dependencies:
- Parent: backend test suite
- Children: src.core.permissions, src.db.models.user
- External: pytest, fastapi
*/
"""

from __future__ import annotations

import pytest
from fastapi import HTTPException

from src.core.permissions import ensure_admin, ensure_chat_access, ensure_upload_access
from src.db.models.user import User, UserRole


def make_user(role: UserRole) -> User:
    return User(auth0_user_id="auth0|1", email="test@example.com", full_name="Test User", role=role, is_active=True)


def test_admin_check_passes_for_admin() -> None:
    ensure_admin(make_user(UserRole.ADMIN))


def test_admin_check_fails_for_non_admin() -> None:
    with pytest.raises(HTTPException):
        ensure_admin(make_user(UserRole.PARTNER))


def test_upload_access_blocks_associate() -> None:
    with pytest.raises(HTTPException):
        ensure_upload_access(make_user(UserRole.ASSOCIATE))


def test_chat_access_allows_associate() -> None:
    ensure_chat_access(make_user(UserRole.ASSOCIATE))
