"""
/*
File: admin.py
Purpose: Exposes admin RBAC and audit endpoints.
Key Features:
- Lists users and updates role/active status
- Returns audit log entries for admin panel visibility
Dependencies:
- Parent: main router registration
- Children: core.deps, schemas.admin, services.admin_service, services.audit_service
- External: FastAPI
*/
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from src.core.deps import get_db, require_admin
from src.db.models.user import User
from src.schemas.admin import (
    AdminUserResponse,
    AuditLogResponse,
    UpdateUserRoleRequest,
    UpdateUserStatusRequest,
)
from src.services.admin_service import AdminService
from src.services.audit_service import AuditService

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/users", response_model=list[AdminUserResponse])
def list_users(
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> list[AdminUserResponse]:
    users = AdminService(db).list_users()
    return [
        AdminUserResponse(
            id=user.id,
            auth0_user_id=user.auth0_user_id,
            email=user.email,
            full_name=user.full_name,
            role=user.role.value,
            is_active=user.is_active,
            last_login_at=user.last_login_at,
            created_at=user.created_at,
            updated_at=user.updated_at,
        )
        for user in users
    ]


@router.patch("/users/{user_id}/role", response_model=AdminUserResponse)
def update_user_role(
    user_id: str,
    payload: UpdateUserRoleRequest,
    request: Request,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> AdminUserResponse:
    service = AdminService(db)

    try:
        updated = service.update_user_role(user_id=user_id, role=payload.role)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc

    AuditService(db).log(
        user=admin_user,
        action="role changed",
        resource_type="user",
        resource_id=updated.id,
        status="success",
        ip_address=request.client.host if request.client else None,
        details_json={"new_role": updated.role.value},
    )

    return AdminUserResponse(
        id=updated.id,
        auth0_user_id=updated.auth0_user_id,
        email=updated.email,
        full_name=updated.full_name,
        role=updated.role.value,
        is_active=updated.is_active,
        last_login_at=updated.last_login_at,
        created_at=updated.created_at,
        updated_at=updated.updated_at,
    )


@router.patch("/users/{user_id}/status", response_model=AdminUserResponse)
def update_user_status(
    user_id: str,
    payload: UpdateUserStatusRequest,
    request: Request,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> AdminUserResponse:
    service = AdminService(db)

    try:
        updated = service.update_user_status(user_id=user_id, is_active=payload.is_active)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc

    AuditService(db).log(
        user=admin_user,
        action="user reactivated" if payload.is_active else "user deactivated",
        resource_type="user",
        resource_id=updated.id,
        status="success",
        ip_address=request.client.host if request.client else None,
        details_json={"is_active": updated.is_active},
    )

    return AdminUserResponse(
        id=updated.id,
        auth0_user_id=updated.auth0_user_id,
        email=updated.email,
        full_name=updated.full_name,
        role=updated.role.value,
        is_active=updated.is_active,
        last_login_at=updated.last_login_at,
        created_at=updated.created_at,
        updated_at=updated.updated_at,
    )


@router.get("/audit-logs", response_model=list[AuditLogResponse])
def list_audit_logs(
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> list[AuditLogResponse]:
    entries = AdminService(db).list_audit_logs()
    return [
        AuditLogResponse(
            id=entry.id,
            user_id=entry.user_id,
            user_email=entry.user_email,
            action=entry.action,
            resource_type=entry.resource_type,
            resource_id=entry.resource_id,
            status=entry.status,
            details_json=entry.details_json,
            ip_address=entry.ip_address,
            created_at=entry.created_at,
        )
        for entry in entries
    ]
