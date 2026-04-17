from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, sessions
from ws.session_ws import router as ws_router

app = FastAPI(title="Athira Platform")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(sessions.router, prefix="/sessions", tags=["sessions"])
app.include_router(ws_router)

@app.get("/")
def root():
    return {"status": "Athira API running"}