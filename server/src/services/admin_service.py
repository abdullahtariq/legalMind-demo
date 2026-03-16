"""
/*
File: admin_service.py
Purpose: Provides admin-focused RBAC and audit data operations.
Key Features:
- Lists users and updates user role or active status
- Reads audit logs for admin observability endpoint
Dependencies:
- Parent: api.routes.admin
- Children: db.models.user, db.models.audit_log
- External: SQLAlchemy
*/
"""

from __future__ import annotations

from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from src.db.models.audit_log import AuditLog
from src.db.models.user import User, UserRole


class AdminService:
    """Service handling administrative data operations."""

    def __init__(self, db: Session) -> None:
        self.db = db

    def list_users(self) -> list[User]:
        return list(self.db.scalars(select(User).order_by(desc(User.created_at))).all())

    def update_user_role(self, user_id: str, role: str) -> User:
        user = self.db.scalar(select(User).where(User.id == user_id))
        if user is None:
            raise ValueError("User not found")

        normalized = role.strip().lower()
        user.role = UserRole(normalized)
        self.db.commit()
        self.db.refresh(user)
        return user

    def update_user_status(self, user_id: str, is_active: bool) -> User:
        user = self.db.scalar(select(User).where(User.id == user_id))
        if user is None:
            raise ValueError("User not found")

        user.is_active = is_active
        self.db.commit()
        self.db.refresh(user)
        return user

    def list_audit_logs(self, limit: int = 200) -> list[AuditLog]:
        query = select(AuditLog).order_by(desc(AuditLog.created_at)).limit(limit)
        return list(self.db.scalars(query).all())
