"""
/*
File: auth_service.py
Purpose: Handles Auth0 token identity sync into local user model.
Key Features:
- Validates access token and normalizes identity claims
- Creates or updates local users with DB-backed role authority
Dependencies:
- Parent: core.deps and auth route
- Children: core.security, db.models.user, utils.timestamps
- External: SQLAlchemy
*/
"""

from __future__ import annotations

import logging

from sqlalchemy import select
from sqlalchemy.orm import Session

from src.core.security import (
    TokenIdentity,
    extract_identity_from_payload,
    fetch_auth0_userinfo,
    validate_auth0_token,
)
from src.db.models.user import User, UserRole
from src.utils.timestamps import utc_now

logger = logging.getLogger(__name__)


class AuthService:
    """Service for Auth0 validation and local user synchronization."""

    @staticmethod
    def validate_identity_from_token(token: str) -> TokenIdentity:
        payload = validate_auth0_token(token)
        identity = extract_identity_from_payload(payload)

        needs_userinfo = (not identity.email) or (identity.full_name == identity.auth0_user_id)
        if not needs_userinfo:
            return identity

        try:
            userinfo = fetch_auth0_userinfo(token)
            enriched = extract_identity_from_payload(userinfo)
            if enriched.auth0_user_id != identity.auth0_user_id:
                logger.warning(
                    "[Auth] userinfo subject mismatch token_sub=%s userinfo_sub=%s",
                    identity.auth0_user_id,
                    enriched.auth0_user_id,
                )
                return identity
            return TokenIdentity(
                auth0_user_id=identity.auth0_user_id,
                email=enriched.email or identity.email,
                full_name=enriched.full_name if enriched.full_name != enriched.auth0_user_id else identity.full_name,
            )
        except Exception as exc:
            logger.warning("[Auth] Failed to enrich identity from userinfo: %s", exc)
            return identity

    @staticmethod
    def sync_user_from_identity(db: Session, identity: TokenIdentity) -> User:
        fallback_email = f"{identity.auth0_user_id.replace('|', '_')}@users.legalmind.dev"
        user = db.scalar(select(User).where(User.auth0_user_id == identity.auth0_user_id))

        if user is None:
            user = User(
                auth0_user_id=identity.auth0_user_id,
                email=identity.email or fallback_email,
                full_name=identity.full_name,
                role=UserRole.PARTNER,
                is_active=True,
                last_login_at=utc_now(),
            )
            db.add(user)
            db.commit()
            db.refresh(user)
            return user

        if identity.email:
            user.email = identity.email
        elif not user.email or user.email.endswith("@auth0.local") or user.email.endswith("@users.legalmind.dev"):
            user.email = fallback_email
        if identity.full_name and identity.full_name != identity.auth0_user_id:
            user.full_name = identity.full_name
        elif not user.full_name or user.full_name == user.auth0_user_id:
            user.full_name = identity.full_name
        user.last_login_at = utc_now()
        db.commit()
        db.refresh(user)
        return user
