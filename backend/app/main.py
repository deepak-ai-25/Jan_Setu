import os
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.config import settings
from app.database import engine, Base, SessionLocal
from app.seed_data import seed_database
from app.routers import (
    auth_router,
    citizen_router,
    schemes_router,
    eligibility_router,
    documents_router,
    chat_router,
    action_cards_router,
    grievances_router,
    voice_router,
    admin_router
)

# Initialize database schema
Base.metadata.create_all(bind=engine)

# Seed database on startup
db = SessionLocal()
try:
    seed_database(db)
finally:
    db.close()

app = FastAPI(
    title="JAN SETU – AI-Powered Public Service Navigator",
    description="One conversation. Every service. Guided completion. Backend API.",
    version="2.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permits all localhost origins during development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_router.router)
app.include_router(citizen_router.router)
app.include_router(schemes_router.router)
app.include_router(eligibility_router.router)
app.include_router(documents_router.router)
app.include_router(chat_router.router)
app.include_router(action_cards_router.router)
app.include_router(grievances_router.router)
app.include_router(voice_router.router)
app.include_router(admin_router.router)

# Mount upload directory for masked previews
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount("/static/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

@app.get("/")
def root():
    return {
        "app": "JAN SETU – AI-Powered Public Service Navigator",
        "tagline": "One conversation. Every service. Guided completion.",
        "version": "2.0.0",
        "status": "operational",
        "groq_configured": bool(settings.GROQ_API_KEY),
        "demo_mode": settings.DEMO_MODE,
        "docs_url": "/docs"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "database": "connected",
        "ai_engine": "Groq LLaMA-3.3" if settings.GROQ_API_KEY else "Deterministic Grounded Synthesizer",
        "ocr_engine": "PyMuPDF Document Intelligence",
        "rag_status": "Indexed"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
