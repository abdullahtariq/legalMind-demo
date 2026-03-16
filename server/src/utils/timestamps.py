"""
/*
File: timestamps.py
Purpose: Provides UTC timestamp helpers shared across backend modules.
Key Features:
- Returns timezone-aware current UTC time
- Returns ISO-8601 string formatting utility
Dependencies:
- Parent: db models and services
- Children: None
- External: datetime
*/
"""

from __future__ import annotations

from datetime import datetime, timezone


def utc_now() -> datetime:
    """Return timezone-aware current UTC datetime."""
    return datetime.now(timezone.utc)


def utc_now_iso() -> str:
    """Return current UTC datetime as ISO-8601 string."""
    return utc_now().isoformat()
