from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import Dict, List
import json

router = APIRouter()

rooms: Dict[str, List[WebSocket]] = {}

@router.websocket("/ws/{session_id}/{username}")
async def session_websocket(websocket: WebSocket, session_id: str, username: str):
    await websocket.accept()

    if session_id not in rooms:
        rooms[session_id] = []
    rooms[session_id].append(websocket)

    await broadcast(session_id, {
        "type": "user_joined",
        "username": username
    }, exclude=websocket)

    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            message["sender"] = username
            await broadcast(session_id, message)

    except WebSocketDisconnect:
        if websocket in rooms.get(session_id, []):
            rooms[session_id].remove(websocket)
        await broadcast(session_id, {
            "type": "user_left",
            "username": username
        })

async def broadcast(session_id: str, message: dict, exclude: WebSocket = None):
    if session_id not in rooms:
        return
    dead = []
    for ws in rooms[session_id]:
        if ws == exclude:
            continue
        try:
            await ws.send_json(message)
        except:
            dead.append(ws)
    for ws in dead:
        rooms[session_id].remove(ws)