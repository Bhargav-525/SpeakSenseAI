import os
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    """
    Project Configuration Manager for SpeakSense AI.
    Loads configurations from environment variables and falls back to defaults.
    """
    # Core Application Configuration
    APP_NAME: str = "SpeakSense AI"
    APP_ENV: str = "development"
    DEBUG: bool = True
    API_V1_STR: str = "/api/v1"
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # Security Configuration
    SECRET_KEY: str = Field(..., validation_alias="SECRET_KEY")
    ALGORITHM: str = "HS256"

    # Database Configuration (SQLite)
    DATABASE_URL: str = "sqlite:///./data/speaksense.db"

    # File Upload & Directory Guidelines
    AUDIO_UPLOAD_DIR: str = "static/uploads"
    MAX_CONTENT_LENGTH: int = 20 * 1024 * 1024  # 20MB Default Limit
    CLEANUP_INTERVAL_MINUTES: int = 15

    # Machine Learning & AI Model Pipeline Configs
    WHISPER_MODEL_NAME: str = "small"
    EMBEDDING_MODEL_NAME: str = "all-mpnet-base-v2"
    LLM_MODEL_NAME: str = "Mistral-7B-Instruct-v0.3"
    MODEL_CACHE_DIR: str = "ai/models"
    GEMINI_API_KEY: str | None = Field(None, validation_alias="GEMINI_API_KEY")

    # Logging Framework Parameters
    LOG_LEVEL: str = "INFO"
    LOG_FILE: str = "logs/speaksense.log"

    # Async Database URL Helper Hook
    @property
    def async_database_url(self) -> str:
        """
        Converts the standard SQLite database path into an asynchronous connection URL.
        """
        if self.DATABASE_URL.startswith("sqlite:///"):
            return self.DATABASE_URL.replace("sqlite:///", "sqlite+aiosqlite:///")
        return self.DATABASE_URL

    # Pydantic Settings Configuration rules: load values from .env if present
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

# Validate SECRET_KEY fallback for staging tests and setup builds
if not os.getenv("SECRET_KEY"):
    os.environ["SECRET_KEY"] = "default-build-and-test-deployment-secret-key-32-chars-long"

settings = Settings()
