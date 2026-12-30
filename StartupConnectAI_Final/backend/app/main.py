
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.core.config import get_settings
from app.core.database import engine
from app.api.v1.endpoints.auth import router as auth_router
from app.api.v1.endpoints.business_profile import (
    router as business_profile_router,
)
from app.api.v1.endpoints.marketplace import (
    router as marketplace_router,
)
from app.api.v1.endpoints.customer_enquiry import (
    router as customer_enquiry_router,
)
from app.api.v1.endpoints.industrial_association import (
    router as industrial_association_router,
)
from app.api.v1.endpoints.member_company import (
    router as member_company_router,
)
from app.api.v1.endpoints.industrial_challenge import (
    router as industrial_challenge_router,
)
from app.api.v1.endpoints.challenge_submission import (
    router as challenge_submission_router,
)

settings = get_settings()

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "Startup Connect AI - A platform connecting "
        "startups with markets, industrial associations, "
        "customers, and business opportunities."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://startupconnectai-iota.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api/v1")
app.include_router(business_profile_router, prefix="/api/v1")
app.include_router(marketplace_router, prefix="/api/v1")
app.include_router(customer_enquiry_router, prefix="/api/v1")
app.include_router(industrial_association_router, prefix="/api/v1")
app.include_router(member_company_router, prefix="/api/v1")
app.include_router(industrial_challenge_router, prefix="/api/v1")
app.include_router(challenge_submission_router, prefix="/api/v1")


@app.get("/", tags=["General"])
def root():
    return {
        "message": "Welcome to Startup Connect AI API",
        "version": settings.APP_VERSION,
        "status": "running",
    }


@app.get("/health", tags=["Health"])
def health_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "application": settings.APP_NAME,
            "database": "connected",
        }
    except Exception:
        return {
            "status": "unhealthy",
            "application": settings.APP_NAME,
            "database": "disconnected",
        }
