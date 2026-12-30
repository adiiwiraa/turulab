from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    app_name: str = "TuruLab API"
    version: str = "2.0.0"
    environment: str = "development"
    database_url: str = f"sqlite:///{(BACKEND_ROOT / 'turulab.db').as_posix()}"
    jwt_secret: str = "turulab-local-dev-secret-change-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60 * 24 * 7
    cors_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]
    model_path: str = str(BACKEND_ROOT / "artifacts" / "psqi_random_forest.pkl")
    model_card_path: str = str(BACKEND_ROOT / "app" / "data" / "model_card.json")

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
