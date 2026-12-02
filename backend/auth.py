"""Student authentication backed by the existing Supabase students table."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import time
from pathlib import Path
from typing import Any
from urllib.parse import quote

import httpx
from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parent.parent
load_dotenv(PROJECT_ROOT / ".env")

SESSION_COOKIE = "mateengr_session"
SESSION_TTL_SECONDS = 12 * 60 * 60


class SupabaseConfigurationError(RuntimeError):
    """Raised when required Supabase environment settings are missing."""


def _required_setting(name: str) -> str:
    value = os.getenv(name, "").strip()
    if not value:
        raise SupabaseConfigurationError(f"{name} must be set in .env")
    return value


def _is_server_key(api_key: str) -> bool:
    if api_key.startswith("sb_secret_"):
        return True
    parts = api_key.split(".")
    if len(parts) != 3:
        return False
    try:
        payload = parts[1] + "=" * (-len(parts[1]) % 4)
        claims = json.loads(base64.urlsafe_b64decode(payload))
    except (ValueError, TypeError, json.JSONDecodeError):
        return False
    return isinstance(claims, dict) and claims.get("role") == "service_role"


def _identifier(name: str) -> str:
    return f'"{name.replace(chr(34), chr(34) * 2)}"'


def verify_student_password(roll_number: str, name: str, password: str) -> bool:
    expected = f"{roll_number[:4]}@{name[:4]}"
    return hmac.compare_digest(expected.casefold(), password.strip().casefold())


def student_profile(row: dict[str, Any]) -> dict[str, str]:
    roll_column = os.getenv("SUPABASE_STUDENT_ROLL_COLUMN", "ROLL NO.").strip()
    name_column = os.getenv("SUPABASE_STUDENT_NAME_COLUMN", "NAME").strip()
    branch_column = os.getenv("SUPABASE_STUDENT_BRANCH_COLUMN", "BRANCH").strip()
    roll_number = row.get(roll_column)
    name = row.get(name_column)
    branch = row.get(branch_column)
    if isinstance(roll_number, int) and not isinstance(roll_number, bool):
        roll_number = str(roll_number)
    if not isinstance(roll_number, str) or not roll_number.strip():
        raise SupabaseConfigurationError(
            "The configured student roll column must contain a roll number"
        )
    if not all(isinstance(value, str) and value.strip() for value in (name, branch)):
        raise SupabaseConfigurationError(
            "The configured student columns must contain non-empty text values"
        )
    return {
        "id": roll_number.strip(),
        "name": name.strip(),
        "rollOrId": roll_number.strip(),
        "branchOrDept": branch.strip(),
        "role": "student",
    }


async def fetch_student(roll_number: str) -> dict[str, Any] | None:
    base_url = _required_setting("SUPABASE_URL").rstrip("/")
    api_key = _required_setting("SUPABASE_KEY")
    if not _is_server_key(api_key):
        raise SupabaseConfigurationError(
            "SUPABASE_KEY must be a server-side secret key (sb_secret_...) or legacy service_role key. "
            "A publishable/anon key cannot reliably read student rows under RLS."
        )
    table = _required_setting("SUPABASE_STUDENT_TABLE")
    roll_column = os.getenv("SUPABASE_STUDENT_ROLL_COLUMN", "ROLL NO.").strip()
    name_column = os.getenv("SUPABASE_STUDENT_NAME_COLUMN", "NAME").strip()
    branch_column = os.getenv("SUPABASE_STUDENT_BRANCH_COLUMN", "BRANCH").strip()
    if not all((roll_column, name_column, branch_column)):
        raise SupabaseConfigurationError("Student column settings must not be empty")

    url = f"{base_url}/rest/v1/{quote(table, safe='')}"
    headers = {
        "apikey": api_key,
        "Authorization": f"Bearer {api_key}",
        "Accept": "application/json",
    }
    params = {
        "select": ",".join(
            _identifier(column)
            for column in (roll_column, name_column, branch_column)
        ),
        _identifier(roll_column): f"eq.{roll_number}",
        "limit": "1",
    }
    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.get(url, headers=headers, params=params)
        response.raise_for_status()
    try:
        rows = response.json()
    except ValueError as error:
        raise SupabaseConfigurationError("Supabase returned an invalid student response") from error
    if not isinstance(rows, list):
        raise SupabaseConfigurationError("Supabase returned an unexpected student response")
    if not rows:
        return None
    if not isinstance(rows[0], dict):
        raise SupabaseConfigurationError("Supabase returned an invalid student row")
    return rows[0]


def create_session_token(roll_number: str, now: int | None = None) -> str:
    secret = _required_setting("AUTH_SECRET")
    if secret in {"change-me-to-a-random-secret", "generate-a-unique-secret-before-running"}:
        raise SupabaseConfigurationError("Replace AUTH_SECRET with a unique random value in .env")
    payload = json.dumps(
        {
            "roll": roll_number,
            "exp": (int(time.time()) if now is None else now) + SESSION_TTL_SECONDS,
        },
        separators=(",", ":"),
    ).encode()
    encoded = base64.urlsafe_b64encode(payload).rstrip(b"=").decode()
    signature = hmac.new(secret.encode(), encoded.encode(), hashlib.sha256).digest()
    signed = base64.urlsafe_b64encode(signature).rstrip(b"=").decode()
    return f"{encoded}.{signed}"


def read_session_token(token: str | None, now: int | None = None) -> str | None:
    if not token:
        return None
    try:
        encoded, signed = token.split(".", 1)
        secret = _required_setting("AUTH_SECRET")
        expected = hmac.new(secret.encode(), encoded.encode(), hashlib.sha256).digest()
        provided = base64.urlsafe_b64decode(signed + "=" * (-len(signed) % 4))
        if not hmac.compare_digest(expected, provided):
            return None
        payload_bytes = base64.urlsafe_b64decode(encoded + "=" * (-len(encoded) % 4))
        payload = json.loads(payload_bytes)
        current_time = int(time.time()) if now is None else now
        if not isinstance(payload, dict) or payload.get("exp", 0) <= current_time:
            return None
        roll_number = payload.get("roll")
        return roll_number if isinstance(roll_number, str) and roll_number else None
    except (ValueError, TypeError, json.JSONDecodeError):
        return None
