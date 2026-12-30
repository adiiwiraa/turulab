from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.core.config import settings
from app.core.database import engine, init_db
from app.routers import admin, assessments, auth
from app.schemas.analytics import HealthResponse
from app.services.ml import ml_service
from app.services.model_card import model_card_service


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    ml_service.load()
    yield


def create_app() -> FastAPI:
    application = FastAPI(
        title=settings.app_name,
        version=settings.version,
        description=(
            "Clinical PSQI scoring, Random Forest inference, exact tree-path feature "
            "contributions, model evaluation metadata, and FIK UPNVJ cohort analytics."
        ),
        lifespan=lifespan,
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )

    application.include_router(auth.router, prefix="/api/v1")
    application.include_router(assessments.router, prefix="/api/v1")
    application.include_router(admin.router, prefix="/api/v1")

    @application.get("/api/v1/health", response_model=HealthResponse, tags=["system"])
    def health() -> HealthResponse:
        db_status = "ok"
        try:
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
        except Exception:
            db_status = "error"
        return HealthResponse(
            status="ok",
            model_loaded=ml_service.is_loaded,
            database=db_status,
            version=settings.version,
        )

    @application.get("/api/v1/model-card", tags=["model"])
    def get_model_card() -> dict[str, Any]:
        try:
            return model_card_service.get_model_card()
        except FileNotFoundError as exc:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Model card data file is unavailable.",
            ) from exc

    return application


app = create_app()
