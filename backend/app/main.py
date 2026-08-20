from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import health, search, verify, sources, file_verify, assistant, conflicts, events, history, auth
from app.core.config import settings

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Finding the News — AI-Powered Real-Time News Verification API",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
)

# CORS setup
origins = [
    settings.FRONTEND_URL,
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include v1 routers
app.include_router(health.router, prefix=settings.API_V1_STR, tags=["Health"])
app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["Authentication & User Accounts"])
app.include_router(search.router, prefix=f"{settings.API_V1_STR}/verify", tags=["Search & Evidence"])
app.include_router(verify.router, prefix=f"{settings.API_V1_STR}/verify", tags=["AI Verification Pipeline"])
app.include_router(conflicts.router, prefix=f"{settings.API_V1_STR}/verify", tags=["Conflict Detection & Consensus"])
app.include_router(events.router, prefix=f"{settings.API_V1_STR}/verify", tags=["Event Intelligence & Timeline"])
app.include_router(file_verify.router, prefix=f"{settings.API_V1_STR}/verify", tags=["File Verification & OCR"])
app.include_router(sources.router, prefix=f"{settings.API_V1_STR}/sources", tags=["Deep Source Extraction"])
app.include_router(assistant.router, prefix=f"{settings.API_V1_STR}/assistant", tags=["Two-Way Voice Assistant"])
app.include_router(history.router, prefix=f"{settings.API_V1_STR}/history", tags=["Verification History & Sessions"])


@app.get("/")
async def root():
    """Root status endpoint."""
    return {
        "message": "Finding the News API is running",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "docs": "/docs",
    }
