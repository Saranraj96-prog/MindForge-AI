import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import learning, oral_practice, tutor, progress, documents
from routes import auth as auth_router

load_dotenv()

app = FastAPI(
    title="MindForge AI Backend",
    description="Adaptive AI Learning Platform Powered by Multi-LLM Failover, Pandas, and NumPy",
    version="2.0.0"
)

# Enable CORS for React frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize MySQL database on startup
@app.on_event("startup")
async def startup_event():
    try:
        from db.mysql_client import init_db
        init_db()
    except Exception as e:
        print(f"[Startup] MySQL init skipped: {e}")

# Bind Routers
app.include_router(auth_router.router)
app.include_router(learning.router)
app.include_router(oral_practice.router)
app.include_router(tutor.router)
app.include_router(progress.router)
app.include_router(documents.router)

@app.get("/")
def read_root():
    return {
        "status": "online",
        "app": "MindForge AI - Adaptive Learning Workspace",
        "version": "2.0.0",
        "llm_providers": ["Gemini", "Groq", "OpenRouter", "OpenAI"],
        "auth": "MySQL + JWT",
        "database": "mindforge_auth"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True, reload_excludes=["data/*", "*.json", "backend/data/*"])

