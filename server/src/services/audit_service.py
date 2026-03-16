"""
/*
File: audit_service.py
Purpose: Provides reusable audit logging for backend actions.
Key Features:
- Persists audit log records with user and resource context
- Standardizes success/failure/access-denied event capture
Dependencies:
- Parent: routes and business services
- Children: db.models.audit_log
- External: SQLAlchemy
*/
"""

from __future__ import annotations

from typing import Optional

from sqlalchemy.orm import Session

from src.db.models.audit_log import AuditLog
from src.db.models.user import User


class AuditService:
    """Service for writing audit records."""

    def __init__(self, db: Session) -> None:
        self.db = db

    def log(
        self,
        *,
        user: Optional[User],
        action: str,
        resource_type: str,
        status: str,
        resource_id: Optional[str] = None,
        details_json: Optional[dict] = None,
        ip_address: Optional[str] = None,
        user_email_override: Optional[str] = None,
    ) -> AuditLog:
        entry = AuditLog(
            user_id=user.id if user else None,
            user_email=user.email if user else (user_email_override or "anonymous"),
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            status=status,
            details_json=details_json or {},
            ip_address=ip_address,
        )
        self.db.add(entry)
        self.db.commit()
        self.db.refresh(entry)
        return entry
