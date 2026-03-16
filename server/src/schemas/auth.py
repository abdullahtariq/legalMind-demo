"""
/*
File: auth.py
Purpose: Defines auth and identity API request/response schemas.
Key Features:
- Represents normalized current user payload
- Maps backend role values to frontend role casing
Dependencies:
- Parent: auth route and auth service
- Children: db.models.user
- External: Pydantic
*/
"""

from __future__ import annotations

from pydantic import BaseModel

from src.db.models.user import UserRole


ROLE_TO_FRONTEND = {
    UserRole.ADMIN: "Admin",
    UserRole.PARTNER: "Partner",
    UserRole.ASSOCIATE: "Associate",
}


class CurrentUserResponse(BaseModel):
    id: str
    email: str
    name: str
    role: str


class BackendSessionResponse(BaseModel):
    user: CurrentUserResponse
