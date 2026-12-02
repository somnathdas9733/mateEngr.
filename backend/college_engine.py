"""Core Python algorithms for attendance, grading, and ephemeral community chat."""

from __future__ import annotations

import math
import time
from typing import Any

TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000
DAILY_MESSAGE_LIMIT = 5
DAILY_FILE_LIMIT = 1
MAX_CHAT_FILE_BYTES = 1024 * 1024


def calculate_safe_bunks(
    total_classes: int,
    attended_classes: int,
    target_percent: float = 75.0,
) -> dict[str, Any]:
    """Calculate attendance percentage, safe bunks remaining, or classes needed."""
    if total_classes <= 0:
        return {
            "total_classes": 0,
            "attended_classes": 0,
            "missed_classes": 0,
            "percentage": 100.0,
            "is_safe": True,
            "status": "safe",
            "safe_bunks": 0,
            "classes_needed": 0,
        }

    target_ratio = target_percent / 100.0
    ratio = attended_classes / total_classes
    percentage = round(ratio * 100.0, 1)
    missed_classes = max(0, total_classes - attended_classes)

    if ratio >= target_ratio:
        safe_bunks = (
            max(0, math.floor(attended_classes / target_ratio - total_classes))
            if target_ratio > 0
            else 0
        )
        return {
            "total_classes": total_classes,
            "attended_classes": attended_classes,
            "missed_classes": missed_classes,
            "percentage": percentage,
            "is_safe": True,
            "status": "safe",
            "safe_bunks": safe_bunks,
            "classes_needed": 0,
        }

    denom = 1.0 - target_ratio
    classes_needed = (
        max(1, math.ceil((target_ratio * total_classes - attended_classes) / denom))
        if denom > 0
        else 0
    )
    return {
        "total_classes": total_classes,
        "attended_classes": attended_classes,
        "missed_classes": missed_classes,
        "percentage": percentage,
        "is_safe": False,
        "status": "danger",
        "safe_bunks": 0,
        "classes_needed": classes_needed,
    }


def attendance_summary(
    logs: list[dict[str, Any]],
    target_percent: float = 75.0,
) -> dict[str, Any]:
    """Summarize attendance logs and return actionable Python engine advice."""
    total = len(logs)
    attended = sum(1 for entry in logs if entry.get("status") == "present")
    summary = calculate_safe_bunks(total, attended, target_percent)
    pct = summary["percentage"]

    if summary["is_safe"]:
        bunks = summary["safe_bunks"]
        summary["advice"] = (
            f"Python Engine: Safe at {pct}% attendance ({attended}/{total} attended). "
            f"You can safely miss {bunks} more class{'es' if bunks != 1 else ''} "
            f"while staying above the {int(target_percent)}% cutoff."
        )
    else:
        needed = summary["classes_needed"]
        summary["advice"] = (
            f"Python Engine: Attendance alert at {pct}% ({attended}/{total} attended). "
            f"Attend the next {needed} consecutive class{'es' if needed != 1 else ''} "
            f"to reach the {int(target_percent)}% cutoff."
        )

    return summary


def grade_projection(
    internal: float,
    midsem: float,
    endsem: float,
    max_marks: float = 100.0,
) -> dict[str, Any]:
    """Compute projected total score, percentage, and engineering letter grade."""
    total = internal + midsem + endsem
    pct = round((total / max_marks) * 100) if max_marks > 0 else 0

    if pct >= 90:
        grade = "O (Outstanding)"
    elif pct >= 80:
        grade = "A+ (Excellent)"
    elif pct >= 70:
        grade = "A (Very Good)"
    elif pct >= 60:
        grade = "B+ (Good)"
    elif pct >= 50:
        grade = "B (Average)"
    else:
        grade = "Pass / Fail threshold"

    return {
        "total": total,
        "max_marks": max_marks,
        "percentage": pct,
        "grade": grade,
    }


def calculate_sgpa(courses: list[dict[str, Any]]) -> dict[str, Any]:
    """Calculate weighted SGPA from course credits and grade points."""
    total_credits = sum(float(c.get("credits", 0)) for c in courses)
    weighted_points = sum(
        float(c.get("credits", 0)) * float(c.get("point", 0)) for c in courses
    )
    sgpa = round(weighted_points / total_credits, 2) if total_credits > 0 else 0.0
    return {
        "total_credits": total_credits,
        "weighted_points": weighted_points,
        "sgpa": sgpa,
    }


def filter_active_24h_chat(
    messages: list[dict[str, Any]],
    now_ms: int | None = None,
) -> list[dict[str, Any]]:
    """Keep only community chat messages created within the last 24 hours."""
    current = now_ms if now_ms is not None else int(time.time() * 1000)
    return [
        msg
        for msg in messages
        if current - int(msg.get("timestamp", 0)) < TWENTY_FOUR_HOURS_MS
    ]


def get_user_daily_chat_quota(
    messages: list[dict[str, Any]],
    user_id: str,
    now_ms: int | None = None,
) -> dict[str, Any]:
    """Compute remaining daily message (5) and file (1) quotas for a user."""
    active = filter_active_24h_chat(messages, now_ms=now_ms)
    user_msgs = [m for m in active if m.get("sender_id") == user_id]
    messages_used = len(user_msgs)
    files_used = sum(1 for m in user_msgs if m.get("file_attachment"))

    messages_remaining = max(0, DAILY_MESSAGE_LIMIT - messages_used)
    files_remaining = max(0, DAILY_FILE_LIMIT - files_used)

    return {
        "messagesUsed": messages_used,
        "messagesRemaining": messages_remaining,
        "filesUsed": files_used,
        "filesRemaining": files_remaining,
        "canSendMessage": messages_remaining > 0,
        "canSendFile": files_remaining > 0,
    }


def validate_chat_submission(
    text: str,
    file_attachment: dict[str, Any] | None,
    quota: dict[str, Any],
) -> tuple[bool, str | None]:
    """Validate a community chat post against 24h limits and file size cap."""
    if not quota.get("canSendMessage", False):
        return False, "Daily message limit reached (5 messages per 24 hours)."

    if not text.strip() and not file_attachment:
        return False, "Please enter a message or attach a file."

    if file_attachment is not None:
        if not quota.get("canSendFile", False):
            return False, "Daily file limit reached (1 file per 24 hours)."
        if int(file_attachment.get("size_bytes", 0)) > MAX_CHAT_FILE_BYTES:
            return False, "Attachment exceeds the strict 1 MB size limit."

    return True, None
