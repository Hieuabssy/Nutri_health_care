"""Application settings for the NutriHealth ML service."""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Environment-driven runtime configuration."""

    GEMINI_API_KEY: str = ""
    YOLO_MODEL_PATH: str = "ml_service/models/models/best.pt"
    RECOMMENDER_PATH: str = "ml_service/models/models/content_based_model.pkl"
    FOOD_DB_PATH: str = "data/processed/food_items_clean.csv"
    ML_SERVICE_PORT: int = 8001
    YOLO_CONFIDENCE: float = 0.45
    MAX_CHAT_SESSIONS: int = 1000

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return a cached settings instance."""

    return Settings()
