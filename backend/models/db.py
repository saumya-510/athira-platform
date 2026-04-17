# Simple in-memory DB for hackathon (replace with SQLite/Postgres for prod)
from datetime import datetime

users_db = {}   # {username: {password_hash, role, name}}
sessions_db = {}  # {session_id: {tutor, student, subject, status, scheduled_at}}

def get_user(username: str):
    return users_db.get(username)

def create_user(username: str, hashed_password: str, role: str, name: str):
    users_db[username] = {
        "username": username,
        "hashed_password": hashed_password,
        "role": role,
        "name": name
    }

def get_all_sessions():
    return list(sessions_db.values())

def create_session(session_id: str, tutor: str, subject: str):
    sessions_db[session_id] = {
        "id": session_id,
        "tutor": tutor,
        "student": None,
        "subject": subject,
        "status": "pending",
        "scheduled_at": datetime.now().isoformat()
    }

def join_session(session_id: str, student: str):
    if session_id in sessions_db:
        sessions_db[session_id]["student"] = student
        sessions_db[session_id]["status"] = "active"
        return sessions_db[session_id]
    return None