"""
/*
File: test_sse.py
Purpose: Validates SSE event formatting utility behavior.
Key Features:
- Ensures event and data lines are emitted correctly
- Ensures each event frame ends with blank-line delimiter
Dependencies:
- Parent: backend test suite
- Children: src.utils.sse
- External: pytest
*/
"""

from __future__ import annotations

from src.utils.sse import format_sse_event


def test_format_sse_event_shape() -> None:
    payload = format_sse_event("token", {"token": "hello "})
    assert payload.startswith("event: token\n")
    assert "data: {\"token\": \"hello \"}" in payload
    assert payload.endswith("\n\n")
