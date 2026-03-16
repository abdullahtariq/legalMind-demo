"""
/*
File: conftest.py
Purpose: Configures Python import path for backend tests.
Key Features:
- Adds server directory to sys.path for src package imports
- Keeps tests runnable from monorepo root
Dependencies:
- Parent: pytest test runner
- Children: None
- External: pytest, pathlib
*/
"""

from __future__ import annotations

import sys
from pathlib import Path

SERVER_DIR = Path(__file__).resolve().parents[1]
if str(SERVER_DIR) not in sys.path:
    sys.path.insert(0, str(SERVER_DIR))
