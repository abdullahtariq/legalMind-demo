"""
/*
File: common.py
Purpose: Defines shared API schema primitives.
Key Features:
- Standard API health response schema
- Shared error detail payload schema
Dependencies:
- Parent: API routes and schema modules
- Children: None
- External: Pydantic
*/
"""

from __future__ import annotations

from pydantic import BaseModel


class HealthResponse(BaseModel):
    status: str
    service: str


class ErrorResponse(BaseModel):
    detail: str
