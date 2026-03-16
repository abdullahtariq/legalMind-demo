"""
/*
File: sse.py
Purpose: Formats Server-Sent Events payloads for streaming responses.
Key Features:
- Encodes event type and JSON payload
- Produces SSE-compliant text frames
Dependencies:
- Parent: services.chat_service and api.routes.chat
- Children: None
- External: json
*/
"""

from __future__ import annotations

import json
from typing import Any


def format_sse_event(event: str, data: dict[str, Any]) -> str:
    """Return a properly formatted SSE event string."""
    payload = json.dumps(data, ensure_ascii=True)
    return f"event: {event}\ndata: {payload}\n\n"
