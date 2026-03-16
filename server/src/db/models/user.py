"""
/*
File: user.py
Purpose: Defines user database model for Auth0 identity and RBAC.
Key Features:
- Stores role and active status for backend authorization
- Tracks login and audit-friendly profile fields
Dependencies:
- Parent: services.auth_service and services.admin_service
- Children: db.base, utils.timestamps
- External: SQLAlchemy
*/
"""

from __future__ import annotations

import enum
import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, Enum, String
from sqlalchemy.orm import Mapped, mapped_column

from src.db.base import Base
from src.utils.timestamps import utc_now

from typing import Optional

class UserRole(str, enum.Enum):
    ADMIN = "admin"
    PARTNER = "partner"
    ASSOCIATE = "associate"


class User(Base):
    """Application user synchronized from Auth0 identity."""

    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    auth0_user_id: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    email: Mapped[str] = mapped_column(String(320), unique=True, index=True, nullable=False)
    full_name: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[UserRole] = mapped_column(Enum(UserRole), default=UserRole.PARTNER, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    last_login_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )
