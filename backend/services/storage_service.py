import re
import mimetypes
import os
from pathlib import Path
from uuid import uuid4

from dotenv import load_dotenv
from supabase import create_client


load_dotenv()

BUCKET_NAME = "academic-documents"
STORAGE_PREFIX = "supabase://"


def get_storage_client():
    supabase_url = os.getenv("SUPABASE_URL")
    supabase_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

    if not supabase_url or not supabase_key:
        raise RuntimeError("Supabase storage credentials are missing.")

    return create_client(supabase_url, supabase_key)


def is_cloud_file(file_path: str) -> bool:
    return file_path.startswith(STORAGE_PREFIX)


def get_object_path(file_path: str) -> str:
    if not is_cloud_file(file_path):
        raise ValueError("Invalid Supabase storage path.")

    return file_path[len(STORAGE_PREFIX):]


def upload_file(local_path: str) -> str:
    path = Path(local_path)

    if not path.is_file():
        raise FileNotFoundError(f"File not found: {local_path}")

    safe_filename = re.sub(r"[^A-Za-z0-9._-]", "_", path.name)
    object_path = f"{uuid4().hex}_{safe_filename}"

    content_type, _ = mimetypes.guess_type(path.name)

    with path.open("rb") as file:
        file_bytes = file.read()

    get_storage_client().storage.from_(BUCKET_NAME).upload(
        path=object_path,
        file=file_bytes,
        file_options={
            "content-type": content_type or "application/octet-stream",
            "upsert": "false"
        }
    )

    return f"{STORAGE_PREFIX}{object_path}"


def download_file(file_path: str) -> bytes:
    object_path = get_object_path(file_path)

    return get_storage_client().storage.from_(
        BUCKET_NAME
    ).download(object_path)


def delete_file(file_path: str) -> None:
    object_path = get_object_path(file_path)

    get_storage_client().storage.from_(
        BUCKET_NAME
    ).remove([object_path])

def upload_bytes(filename: str, file_bytes: bytes) -> str:
    safe_filename = re.sub(
        r"[^A-Za-z0-9._-]",
        "_",
        Path(filename).name
    )
    object_path = f"{uuid4().hex}_{safe_filename}"

    content_type, _ = mimetypes.guess_type(filename)

    get_storage_client().storage.from_(BUCKET_NAME).upload(
        path=object_path,
        file=file_bytes,
        file_options={
            "content-type": content_type or "application/octet-stream",
            "upsert": "false"
        }
    )

    return f"{STORAGE_PREFIX}{object_path}"
