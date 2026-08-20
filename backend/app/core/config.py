from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    APP_NAME: str = "finding-the-news"
    APP_VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    FRONTEND_URL: str = "http://localhost:5173"
    ENVIRONMENT: str = "development"

    # Search Configuration (Phase 3)
    SEARCH_PROVIDER: str = "ddg"  # Options: 'ddg', 'tavily', 'serper', 'mock'
    SEARCH_API_KEY: str = ""
    SEARCH_API_URL: str = ""
    MAX_SEARCH_QUERIES: int = 4
    MAX_RESULTS_PER_QUERY: int = 8
    MAX_FINAL_SOURCES: int = 20
    SEARCH_TIMEOUT_SECONDS: int = 8

    # AI Verification Configuration (Phase 4)
    AI_PROVIDER: str = "groq"  # Options: 'groq', 'anthropic', 'heuristic'
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "llama-3.3-70b-versatile"
    ANTHROPIC_API_KEY: str = ""
    AI_MODEL: str = "claude-3-5-sonnet-20241022"
    AI_MAX_TOKENS: int = 2000
    AI_TEMPERATURE: float = 0.1

    # File Processing & OCR Configuration (Phase 6)
    MAX_UPLOAD_SIZE_MB: int = 10
    MAX_PDF_PAGES: int = 15
    MAX_EXTRACTED_CHARS: int = 20000
    MAX_CLAIMS_PER_FILE: int = 5

    # Database Configuration (Phase 10)
    DATABASE_URL: str = "sqlite:///./finding_the_news.db"
    HISTORY_RETENTION_DAYS: int = 365

    # Authentication & JWT Configuration (Phase 11)
    JWT_SECRET_KEY: str = "dev-secret-key-finding-the-news-2026-super-secure-change-in-prod"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours for dev convenience

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()
