"""
/*
File: file_storage.py
Purpose: Handles local filesystem storage for uploaded documents.
Key Features:
- Saves uploaded files to configured local directory
- Generates stable unique filenames for storage
Dependencies:
- Parent: services.document_service
- Children: utils.timestamps
- External: pathlib, uuid, shutil
*/
"""

from __future__ import annotations

import shutil
import uuid
from pathlib import Path
from typing import Union

from fastapi import UploadFile


def ensure_directory(path: Union[str, Path]) -> Path:
    """Create storage directory if it does not exist."""
    directory = Path(path)
    directory.mkdir(parents=True, exist_ok=True)
    return directory


def build_storage_filename(original_filename: str) -> str:
    """Create a unique local storage filename while preserving extension."""
    extension = Path(original_filename).suffix.lower() or ".pdf"
    return f"{uuid.uuid4().hex}{extension}"


def save_upload_file(upload_file: UploadFile, upload_dir: Union[str, Path]) -> str:
    """Persist uploaded file on local filesystem and return absolute path string."""
    directory = ensure_directory(upload_dir)
    storage_name = build_storage_filename(upload_file.filename or "document.pdf")
    target_path = directory / storage_name

    with target_path.open("wb") as buffer:
        shutil.copyfileobj(upload_file.file, buffer)

    return str(target_path.resolve())
