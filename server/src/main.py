"""
/*
File: main.py
Purpose: FastAPI application entrypoint and route composition.
Key Features:
- Configures CORS, startup initialization, and health endpoint
- Registers auth, admin, document, and chat routes
Dependencies:
- Parent: Uvicorn application runner
- Children: api.routes modules, core.config, db.session, db.models, schemas.common
- External: FastAPI
*/
"""

from __future__ import annotations

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.api.routes import admin, auth, chat, documents
from src.core.config import get_settings
from src.db import models  # noqa: F401 - ensures ORM models are imported for metadata registration
from src.db.session import initialize_database
from src.schemas.common import HealthResponse

settings = get_settings()
logging.basicConfig(level=logging.INFO)

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    initialize_database()


@app.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(status="ok", service=settings.app_name)


app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(documents.router)
app.include_router(chat.router)
