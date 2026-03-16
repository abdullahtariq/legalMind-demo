"""
/*
File: admin.py
Purpose: Defines schemas for admin RBAC and audit management endpoints.
Key Features:
- User role/status update request models
- User list and audit log response models
Dependencies:
- Parent: admin route and admin service
- Children: None
- External: Pydantic
*/
"""

from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class AdminUserResponse(BaseModel):
    id: str
    auth0_user_id: str
    email: str
    full_name: str
    role: str
    is_active: bool
    last_login_at: Optional[datetime]
    created_at: datetime
    updated_at: datetime


class UpdateUserRoleRequest(BaseModel):
    role: str


class UpdateUserStatusRequest(BaseModel):
    is_active: bool


class AuditLogResponse(BaseModel):
    id: str
    user_id: Optional[str]
    user_email: str
    action: str
    resource_type: str
    resource_id: Optional[str]
    status: str
    details_json: dict
    ip_address: Optional[str]
    created_at: datetime
