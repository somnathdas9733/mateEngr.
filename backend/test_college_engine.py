"""Unit and API tests for the mateEngr. Python backend."""

from __future__ import annotations

import os
import time
import unittest
from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

from backend.auth import (
    SESSION_TTL_SECONDS,
    create_session_token,
    read_session_token,
    student_profile,
    verify_student_password,
    _is_server_key,
)
from backend.college_engine import (
    MAX_CHAT_FILE_BYTES,
    TWENTY_FOUR_HOURS_MS,
    attendance_summary,
    calculate_safe_bunks,
    calculate_sgpa,
    filter_active_24h_chat,
    get_user_daily_chat_quota,
    grade_projection,
    validate_chat_submission,
)
from backend.main import app
from backend.store import store


class TestStudentAuthentication(unittest.TestCase):
    def test_only_server_side_supabase_keys_are_accepted(self) -> None:
        self.assertTrue(_is_server_key("sb_secret_test"))
        self.assertFalse(_is_server_key("sb_publishable_test"))

    def test_student_profile_and_password_format(self) -> None:
        profile = student_profile(
            {"ROLL NO.": "23CSE042", "NAME": "Aarav Sharma", "BRANCH": "CSE"}
        )
        self.assertEqual(profile["id"], "23CSE042")
        self.assertEqual(profile["name"], "Aarav Sharma")
        self.assertEqual(profile["branchOrDept"], "CSE")
        self.assertTrue(verify_student_password("23CSE042", "Aarav Sharma", "23CS@Aara"))
        self.assertFalse(verify_student_password("23CSE042", "Aarav Sharma", "wrong"))
        numeric_profile = student_profile(
            {"ROLL NO.": 10300125310, "NAME": "Aarav Sharma", "BRANCH": "CSE"}
        )
        self.assertEqual(numeric_profile["rollOrId"], "10300125310")

    def test_signed_session_token_expiry_and_tampering(self) -> None:
        with patch.dict(os.environ, {"AUTH_SECRET": "test-auth-secret"}):
            token = create_session_token("23CSE042", now=100)
            self.assertEqual(read_session_token(token, now=101), "23CSE042")
            self.assertIsNone(
                read_session_token(token, now=100 + SESSION_TTL_SECONDS)
            )
            self.assertIsNone(read_session_token(token + "bad", now=101))


class TestCollegeEngine(unittest.TestCase):
    def test_safe_bunks_above_cutoff(self) -> None:
        res = calculate_safe_bunks(total_classes=42, attended_classes=35, target_percent=75.0)
        self.assertTrue(res["is_safe"])
        self.assertEqual(res["percentage"], 83.3)
        self.assertEqual(res["safe_bunks"], 4)
        self.assertEqual(res["classes_needed"], 0)

    def test_safe_bunks_below_cutoff(self) -> None:
        res = calculate_safe_bunks(total_classes=20, attended_classes=12, target_percent=75.0)
        self.assertFalse(res["is_safe"])
        self.assertEqual(res["percentage"], 60.0)
        self.assertEqual(res["safe_bunks"], 0)
        self.assertEqual(res["classes_needed"], 12)

    def test_attendance_summary_logs(self) -> None:
        logs = [{"status": "present"}] * 35 + [{"status": "missed"}] * 7
        res = attendance_summary(logs, target_percent=75.0)
        self.assertEqual(res["status"], "safe")
        self.assertIn("Python Engine", res["advice"])

    def test_grade_and_sgpa(self) -> None:
        proj = grade_projection(27, 18, 46, 100)
        self.assertEqual(proj["total"], 91)
        self.assertEqual(proj["grade"], "O (Outstanding)")

        sgpa = calculate_sgpa([{"credits": 4, "point": 9}, {"credits": 4, "point": 8}])
        self.assertEqual(sgpa["sgpa"], 8.5)

    def test_chat_24h_filter_and_quotas(self) -> None:
        now = int(time.time() * 1000)
        msgs = [
            {"id": "old", "sender_id": "u1", "timestamp": now - TWENTY_FOUR_HOURS_MS - 1000},
            {
                "id": "recent1",
                "sender_id": "u1",
                "timestamp": now - 1000,
                "file_attachment": {"name": "a.pdf", "size_bytes": 100, "file_type": "pdf"},
            },
        ]
        active = filter_active_24h_chat(msgs, now_ms=now)
        self.assertEqual(len(active), 1)
        quota = get_user_daily_chat_quota(active, "u1", now_ms=now)
        self.assertEqual(quota["messagesRemaining"], 4)
        self.assertEqual(quota["filesRemaining"], 0)

        ok, err = validate_chat_submission(
            "hi",
            {"name": "b.pdf", "size_bytes": MAX_CHAT_FILE_BYTES + 1, "file_type": "pdf"},
            quota,
        )
        self.assertFalse(ok)
        self.assertIsNotNone(err)


class TestFastAPIBackend(unittest.TestCase):
    def setUp(self) -> None:
        store.reset()
        self.client = TestClient(app)

    def test_health_and_bootstrap(self) -> None:
        health = self.client.get("/api/health")
        self.assertEqual(health.status_code, 200)
        self.assertEqual(health.json()["engine"], "python")

        boot = self.client.get("/api/bootstrap")
        self.assertEqual(boot.status_code, 200)
        data = boot.json()
        self.assertIn("courses", data)
        self.assertIn("attendanceRecords", data)
        self.assertEqual(data["courses"], [])
        self.assertEqual(data["timetable"], [])
        self.assertEqual(data["attendanceRecords"], {})
        self.assertEqual(data["studyMaterials"], [])
        self.assertEqual(data["notices"], [])
        self.assertEqual(data["chatMessages"], [])
        self.assertEqual(data["holidays"], [])
        self.assertEqual(data["easyFindItems"], [])

    def test_login_and_session_use_supabase_student_profile(self) -> None:
        student = {
            "ROLL NO.": 10300125310,
            "NAME": "Aarav Sharma",
            "BRANCH": "Computer Science",
        }
        with (
            patch("backend.main.fetch_student", new_callable=AsyncMock) as fetch_student,
            patch.dict(os.environ, {"AUTH_SECRET": "test-auth-secret"}),
        ):
            fetch_student.return_value = student
            login = self.client.post(
                "/api/login",
                json={"username": "10300125310", "password": "1030@Aara"},
            )
            self.assertEqual(login.status_code, 200)
            self.assertEqual(login.json()["user"]["name"], "Aarav Sharma")
            self.assertEqual(login.json()["user"]["rollOrId"], "10300125310")
            self.assertNotIn("SUPABASE_KEY", login.text)
            self.assertIn("httponly", login.headers["set-cookie"].lower())

            session = self.client.get("/api/session")
            self.assertEqual(session.status_code, 200)
            self.assertEqual(session.json()["user"]["rollOrId"], "10300125310")

            logout = self.client.post("/api/logout")
            self.assertEqual(logout.status_code, 200)
            session_after_logout = self.client.get("/api/session")
            self.assertEqual(session_after_logout.status_code, 200)
            self.assertIsNone(session_after_logout.json()["user"])

    def test_login_rejects_invalid_password(self) -> None:
        with (
            patch("backend.main.fetch_student", new_callable=AsyncMock) as fetch_student,
            patch.dict(os.environ, {"AUTH_SECRET": "test-auth-secret"}),
        ):
            fetch_student.return_value = {
                "ROLL NO.": 10300125310,
                "NAME": "Aarav Sharma",
                "BRANCH": "Computer Science",
            }
            response = self.client.post(
                "/api/login",
                json={"username": "10300125310", "password": "incorrect"},
            )
        self.assertEqual(response.status_code, 401)

    def test_login_rejects_non_numeric_roll_before_supabase_lookup(self) -> None:
        with patch("backend.main.fetch_student", new_callable=AsyncMock) as fetch_student:
            response = self.client.post(
                "/api/login",
                json={"username": "not-a-roll", "password": "invalid"},
            )
        self.assertEqual(response.status_code, 401)
        fetch_student.assert_not_awaited()

    def test_python_endpoint(self) -> None:
        resp = self.client.post(
            "/api/python",
            json={
                "action": "attendance_summary",
                "params": {
                    "logs": [{"status": "present"}] * 9 + [{"status": "missed"}],
                    "target_percent": 75,
                },
            },
        )
        self.assertEqual(resp.status_code, 200)
        body = resp.json()
        self.assertEqual(body["status"], "success")
        self.assertEqual(body["result"]["percentage"], 90.0)

    def test_notices_materials_attendance_and_chat(self) -> None:
        n_resp = self.client.post(
            "/api/notices",
            json={
                "title": "Lab Exam Notice",
                "date": "2026-10-25",
                "category": "Examination",
                "priority": "High",
                "department": "CSE",
                "content": "Bring lab records.",
                "author": "Faculty",
            },
        )
        self.assertEqual(n_resp.status_code, 200)

        m_resp = self.client.post(
            "/api/materials",
            json={
                "subjectId": "cs301",
                "subjectName": "Data Structures & Algorithms",
                "title": "Graph Notes",
                "fileType": "pdf",
                "fileSize": "500 KB",
                "uploadedBy": "Dr. Priya Nair",
                "uploadDate": "2026-10-25",
                "downloadUrl": "#",
                "description": "Shortest path notes",
            },
        )
        self.assertEqual(m_resp.status_code, 200)

        a_resp = self.client.post(
            "/api/attendance/mark",
            json={
                "dateStr": "2026-10-27",
                "subject": "Operating Systems",
                "status": "missed",
            },
        )
        self.assertEqual(a_resp.status_code, 200)
        self.assertIn("2026-10-27", a_resp.json()["attendanceRecords"])

        c_resp = self.client.post(
            "/api/chat",
            json={
                "sender_id": "stu_aarav",
                "sender_name": "you",
                "is_user": True,
                "text": "Hello from Python backend test",
            },
        )
        self.assertEqual(c_resp.status_code, 200)
        self.assertTrue(c_resp.json()["success"])


if __name__ == "__main__":
    unittest.main()
