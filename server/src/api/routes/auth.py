"""
/*
File: auth.py
Purpose: Exposes identity endpoint for authenticated frontend sessions.
Key Features:
- Returns normalized current user data from DB-backed identity
- Uses centralized authentication dependency
Dependencies:
- Parent: main router registration
- Children: core.deps, schemas.auth
- External: FastAPI
*/
"""

from __future__ import annotations

import logging

from fastapi import APIRouter, Depends

from src.core.deps import require_authenticated_user
from src.db.models.user import User
from src.schemas.auth import CurrentUserResponse, ROLE_TO_FRONTEND

router = APIRouter(prefix="/auth", tags=["auth"])
logger = logging.getLogger(__name__)


@router.get("/me", response_model=CurrentUserResponse)
def get_me(current_user: User = Depends(require_authenticated_user)) -> CurrentUserResponse:
    response = CurrentUserResponse(
        id=current_user.id,
        email=current_user.email,
        name=current_user.full_name,
        role=ROLE_TO_FRONTEND[current_user.role],
    )
    logger.info(
        "[Auth] /auth/me response id=%s email=%s name=%s role=%s",
        str(response.id),
        response.email,
        response.name,
        response.role,
    )
    return response
