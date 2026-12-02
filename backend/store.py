"""Thread-safe in-memory college data store backed by Python."""

from __future__ import annotations

import copy
import threading
import time
from typing import Any

from backend.college_engine import (
    filter_active_24h_chat,
    get_user_daily_chat_quota,
    validate_chat_submission,
)


def _empty_data() -> dict[str, Any]:
    return {
        "courses": [],
        "timetable": [],
        "attendanceRecords": {},
        "holidays": [],
        "studyMaterials": [],
        "notices": [],
        "chatMessages": [],
        "easyFindItems": [],
    }

class CollegeStore:
    """Thread-safe empty data store for the mateEngr. Python backend."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._data = _empty_data()

    def reset(self) -> None:
        with self._lock:
            self._data = _empty_data()

    def get_bootstrap(self) -> dict[str, Any]:
        with self._lock:
            self._data["chatMessages"] = filter_active_24h_chat(
                self._data["chatMessages"]
            )
            return copy.deepcopy(self._data)

    def get_courses(self) -> list[dict[str, Any]]:
        with self._lock:
            return copy.deepcopy(self._data["courses"])

    def get_timetable(self) -> list[dict[str, Any]]:
        with self._lock:
            return copy.deepcopy(self._data["timetable"])

    def add_timetable_slot(self, slot: dict[str, Any]) -> dict[str, Any]:
        with self._lock:
            created = {**slot, "id": f"tt_{int(time.time() * 1000)}"}
            self._data["timetable"].append(created)
            return copy.deepcopy(created)

    def get_attendance(self) -> dict[str, Any]:
        with self._lock:
            return copy.deepcopy(self._data["attendanceRecords"])

    def mark_attendance(
        self,
        date_str: str,
        subject: str,
        status: str,
        teacher_name: str = "Faculty Member",
    ) -> dict[str, Any]:
        with self._lock:
            records = self._data["attendanceRecords"]
            existing = records.get(date_str)

            if status == "missed":
                miss_detail = {
                    "id": f"miss_{int(time.time() * 1000)}",
                    "dateStr": date_str,
                    "subject": subject,
                    "teacherName": teacher_name,
                    "timeDuration": "10:00 AM - 11:00 AM",
                    "roomNo": "LH-201",
                    "reason": "Marked absent by course instructor",
                    "status": "unexcused",
                }
                if existing:
                    existing["missedCount"] += 1
                    existing["classesMissed"].append(miss_detail)
                else:
                    records[date_str] = {
                        "dateStr": date_str,
                        "missedCount": 1,
                        "classesMissed": [miss_detail],
                    }
            else:
                if existing and existing["missedCount"] > 1:
                    existing["missedCount"] -= 1
                    existing["classesMissed"].pop()
                elif existing:
                    del records[date_str]

            return copy.deepcopy(records)

    def get_materials(self) -> list[dict[str, Any]]:
        with self._lock:
            return copy.deepcopy(self._data["studyMaterials"])

    def add_material(self, material: dict[str, Any]) -> dict[str, Any]:
        with self._lock:
            created = {**material, "id": f"mat_{int(time.time() * 1000)}"}
            self._data["studyMaterials"].insert(0, created)
            return copy.deepcopy(created)

    def get_notices(self) -> list[dict[str, Any]]:
        with self._lock:
            return copy.deepcopy(self._data["notices"])

    def add_notice(self, notice: dict[str, Any]) -> dict[str, Any]:
        with self._lock:
            created = {**notice, "id": f"not_{int(time.time() * 1000)}"}
            self._data["notices"].insert(0, created)
            return copy.deepcopy(created)

    def get_holidays(self) -> list[dict[str, Any]]:
        with self._lock:
            return copy.deepcopy(self._data["holidays"])

    def get_easy_find(self) -> list[dict[str, Any]]:
        with self._lock:
            return copy.deepcopy(self._data["easyFindItems"])

    def get_active_chat(self) -> list[dict[str, Any]]:
        with self._lock:
            self._data["chatMessages"] = filter_active_24h_chat(
                self._data["chatMessages"]
            )
            return copy.deepcopy(self._data["chatMessages"])

    def post_chat_message(
        self,
        sender_id: str,
        sender_name: str,
        is_user: bool,
        text: str,
        file_attachment: dict[str, Any] | None = None,
    ) -> tuple[bool, dict[str, Any] | str]:
        with self._lock:
            now_ms = int(time.time() * 1000)
            self._data["chatMessages"] = filter_active_24h_chat(
                self._data["chatMessages"], now_ms=now_ms
            )
            quota = get_user_daily_chat_quota(
                self._data["chatMessages"], sender_id, now_ms=now_ms
            )
            valid, error = validate_chat_submission(text, file_attachment, quota)
            if not valid:
                return False, error or "Validation failed"

            new_msg: dict[str, Any] = {
                "id": f"cmsg_{now_ms}",
                "sender_id": sender_id,
                "sender_name": sender_name,
                "is_user": is_user,
                "text": text.strip(),
                "timestamp": now_ms,
            }
            if file_attachment is not None:
                new_msg["file_attachment"] = file_attachment

            self._data["chatMessages"].append(new_msg)
            return True, copy.deepcopy(new_msg)


store = CollegeStore()
