"""
/*
File: session.py
Purpose: Configures SQLAlchemy engine and database session factory.
Key Features:
- Creates global engine from configured database URL
- Exposes request-scoped session dependency helper
Dependencies:
- Parent: main app startup and core dependencies
- Children: core.config, db.base
- External: SQLAlchemy
*/
"""

from __future__ import annotations

from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from src.core.config import get_settings
from src.db.base import Base

settings = get_settings()

engine = create_engine(settings.database_url, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False, expire_on_commit=False)


def get_db_session() -> Generator[Session, None, None]:
    """Yield a request-scoped database session."""
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


def initialize_database() -> None:
    """Create database tables for all imported models."""
    Base.metadata.create_all(bind=engine)
