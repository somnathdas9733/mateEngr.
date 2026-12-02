"""FastAPI backend entry point for mateEngr."""

from __future__ import annotations

from pathlib import Path
from typing import Any, Literal

import httpx
from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend.auth import (
    SESSION_COOKIE,
    SupabaseConfigurationError,
    create_session_token,
    fetch_student,
    read_session_token,
    student_profile,
    verify_student_password,
)
from backend.college_engine import (
    attendance_summary,
    calculate_safe_bunks,
    calculate_sgpa,
    grade_projection,
)
from backend.store import store

BASE_DIR = Path(__file__).resolve().parent.parent
DIST_DIR = BASE_DIR / "dist"

app = FastAPI(
    title="mateEngr. Python Backend",
    description="Python 3 FastAPI backend powering mateEngr. campus companion",
    version="1.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PythonEngineRequest(BaseModel):
    action: str
    params: dict[str, Any] = Field(default_factory=dict)


class LoginRequest(BaseModel):
    username: str
    password: str


class NoticeCreate(BaseModel):
    title: str
    date: str
    category: Literal["Academic", "Examination", "Placement", "Events", "Fee & Scholarship"]
    priority: Literal["High", "Normal", "Urgent"]
    department: str
    content: str
    author: str
    attachmentName: str | None = None


class MaterialCreate(BaseModel):
    subjectId: str
    subjectName: str
    title: str
    fileType: Literal["pdf", "notes", "slides", "pyq"]
    fileSize: str
    uploadedBy: str
    uploadDate: str
    downloadUrl: str = "#"
    description: str


class AttendanceMarkRequest(BaseModel):
    dateStr: str
    subject: str
    studentId: str = "stu_aarav"
    status: Literal["present", "missed"]
    teacherName: str = "Faculty Member"


class TimetableSlotCreate(BaseModel):
    day: Literal["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
    subject: str
    teacherName: str
    roomNo: str
    timeDuration: str
    slotType: Literal["Lecture", "Lab", "Tutorial"]


class FileAttachment(BaseModel):
    name: str
    size_bytes: int
    file_type: str


class ChatMessageCreate(BaseModel):
    sender_id: str
    sender_name: str
    is_user: bool = True
    text: str = ""
    file_attachment: FileAttachment | None = None


def _supabase_http_error(error: httpx.HTTPError) -> HTTPException:
    if isinstance(error, httpx.HTTPStatusError):
        status = error.response.status_code
        if status == 404:
            detail = "Supabase table or column not found. Check the existing table and column names in .env."
        elif status in (401, 403):
            detail = "Supabase denied access. Check SUPABASE_KEY and table permissions."
        else:
            detail = f"Supabase student lookup failed (HTTP {status})."
    else:
        detail = "Unable to contact Supabase. Check SUPABASE_URL and network connectivity."
    return HTTPException(status_code=502, detail=detail)


@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {"status": "ok", "engine": "python", "framework": "fastapi"}


@app.get("/api/bootstrap")
def get_bootstrap() -> dict[str, Any]:
    return store.get_bootstrap()


@app.post("/api/login")
async def login(payload: LoginRequest, request: Request, response: Response) -> dict[str, Any]:
    username = payload.username.strip()
    if not username or not username.isascii() or not username.isdecimal() or not payload.password:
        raise HTTPException(status_code=401, detail="Invalid username or password")
    try:
        row = await fetch_student(username)
        if row is None:
            raise HTTPException(status_code=401, detail="Invalid username or password")
        profile = student_profile(row)
        if not verify_student_password(
            profile["rollOrId"], profile["name"], payload.password
        ):
            raise HTTPException(status_code=401, detail="Invalid username or password")
        token = create_session_token(profile["rollOrId"])
    except SupabaseConfigurationError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error
    except httpx.HTTPError as error:
        raise _supabase_http_error(error) from error

    response.set_cookie(
        key=SESSION_COOKIE,
        value=token,
        max_age=12 * 60 * 60,
        httponly=True,
        secure=request.url.scheme == "https",
        samesite="lax",
    )
    return {"user": profile}


@app.get("/api/session")
async def get_session(request: Request) -> dict[str, Any]:
    try:
        roll_number = read_session_token(request.cookies.get(SESSION_COOKIE))
    except SupabaseConfigurationError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error
    if roll_number is None:
        return {"user": None}
    try:
        row = await fetch_student(roll_number)
        if row is None:
            raise HTTPException(status_code=401, detail="Student record no longer exists")
        return {"user": student_profile(row)}
    except SupabaseConfigurationError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error
    except httpx.HTTPError as error:
        raise _supabase_http_error(error) from error


@app.post("/api/logout")
def logout(response: Response) -> dict[str, str]:
    response.delete_cookie(key=SESSION_COOKIE, httponly=True, samesite="lax")
    return {"status": "signed out"}


@app.post("/api/python")
def run_python_engine(payload: PythonEngineRequest) -> dict[str, Any]:
    action = payload.action
    params = payload.params

    if action == "attendance_summary":
        result = attendance_summary(
            logs=params.get("logs", []),
            target_percent=float(params.get("target_percent", 75)),
        )
        return {"status": "success", "result": result}

    if action == "safe_bunks":
        result = calculate_safe_bunks(
            total_classes=int(params.get("total_classes", 0)),
            attended_classes=int(params.get("attended_classes", 0)),
            target_percent=float(params.get("target_percent", 75)),
        )
        return {"status": "success", "result": result}

    if action == "grade_projection":
        result = grade_projection(
            internal=float(params.get("internal", 0)),
            midsem=float(params.get("midsem", 0)),
            endsem=float(params.get("endsem", 0)),
            max_marks=float(params.get("max_marks", 100)),
        )
        return {"status": "success", "result": result}

    if action == "sgpa":
        result = calculate_sgpa(courses=params.get("courses", []))
        return {"status": "success", "result": result}

    raise HTTPException(status_code=400, detail=f"Unsupported action: {action}")


@app.get("/api/courses")
def list_courses() -> list[dict[str, Any]]:
    return store.get_courses()


@app.get("/api/timetable")
def list_timetable() -> list[dict[str, Any]]:
    return store.get_timetable()


@app.post("/api/timetable")
def create_timetable_slot(payload: TimetableSlotCreate) -> dict[str, Any]:
    return store.add_timetable_slot(payload.model_dump())


@app.get("/api/attendance")
def list_attendance() -> dict[str, Any]:
    return store.get_attendance()


@app.post("/api/attendance/mark")
def mark_attendance(payload: AttendanceMarkRequest) -> dict[str, Any]:
    records = store.mark_attendance(
        date_str=payload.dateStr,
        subject=payload.subject,
        status=payload.status,
        teacher_name=payload.teacherName,
    )
    return {"status": "success", "attendanceRecords": records}


@app.get("/api/materials")
def list_materials() -> list[dict[str, Any]]:
    return store.get_materials()


@app.post("/api/materials")
def create_material(payload: MaterialCreate) -> dict[str, Any]:
    return store.add_material(payload.model_dump())


@app.get("/api/notices")
def list_notices() -> list[dict[str, Any]]:
    return store.get_notices()


@app.post("/api/notices")
def create_notice(payload: NoticeCreate) -> dict[str, Any]:
    return store.add_notice(payload.model_dump())


@app.get("/api/holidays")
def list_holidays() -> list[dict[str, Any]]:
    return store.get_holidays()


@app.get("/api/easyfind")
def list_easy_find() -> list[dict[str, Any]]:
    return store.get_easy_find()


@app.get("/api/chat")
def list_chat_messages() -> list[dict[str, Any]]:
    return store.get_active_chat()


@app.post("/api/chat")
def post_chat_message(payload: ChatMessageCreate) -> dict[str, Any]:
    ok, result = store.post_chat_message(
        sender_id=payload.sender_id,
        sender_name=payload.sender_name,
        is_user=payload.is_user,
        text=payload.text,
        file_attachment=payload.file_attachment.model_dump()
        if payload.file_attachment
        else None,
    )
    if not ok:
        raise HTTPException(status_code=400, detail=str(result))
    return {"success": True, "message": result}


# Serve Vite production bundle from dist/ if present
if (DIST_DIR / "assets").is_dir():
    app.mount("/assets", StaticFiles(directory=DIST_DIR / "assets"), name="assets")


@app.get("/{full_path:path}")
def serve_spa(full_path: str) -> Any:
    if full_path.startswith("api/"):
        raise HTTPException(status_code=404, detail="API route not found")
    index_file = DIST_DIR / "index.html"
    if index_file.is_file():
        return FileResponse(index_file)
    return {
        "message": "mateEngr. Python FastAPI backend is running. Build frontend with 'npm run build' or run Vite dev server on port 8000."
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=False)
