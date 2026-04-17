from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
import uuid
import subprocess
from models.db import get_all_sessions, create_session, join_session
from routers.auth import get_current_user
from services.ai_graph import extract_concepts

router = APIRouter()

class CreateSessionRequest(BaseModel):
    subject: str

class RunCodeRequest(BaseModel):
    code: str

@router.post("/create")
def create(req: CreateSessionRequest, user=Depends(get_current_user)):
    if user["role"] != "tutor":
        raise HTTPException(status_code=403, detail="Only tutors can create sessions")
    session_id = str(uuid.uuid4())[:8]
    create_session(session_id, user["username"], req.subject)
    return {"session_id": session_id}

@router.get("/list")
def list_sessions(user=Depends(get_current_user)):
    return get_all_sessions()

@router.post("/join/{session_id}")
def join(session_id: str, user=Depends(get_current_user)):
    session = join_session(session_id, user["username"])
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session

@router.post("/run-code")
def run_code(req: RunCodeRequest, user=Depends(get_current_user)):
    try:
        result = subprocess.run(
            ["python", "-c", req.code],
            capture_output=True, text=True, timeout=5
        )
        output = result.stdout + result.stderr
        return {"output": output or "(no output)"}
    except subprocess.TimeoutExpired:
        return {"output": "Error: Code timed out after 5 seconds"}
    except Exception as e:
        return {"output": f"Error: {str(e)}"}

@router.post("/analyze/{session_id}")
def analyze(session_id: str, payload: dict, user=Depends(get_current_user)):
    transcript = payload.get("transcript", "")
    if not transcript:
        raise HTTPException(status_code=400, detail="Transcript is empty")
    result = extract_concepts(transcript)
    return result