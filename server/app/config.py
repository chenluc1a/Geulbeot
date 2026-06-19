"""글벗 서버 설정 — Pydantic Settings"""
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # ── App ──
    APP_NAME: str = "글벗"
    DEBUG: bool = True

    # ── Database ──
    DATABASE_URL: str = "postgresql+asyncpg://geulbeot:geulbeot_local_2026@localhost:5432/geulbeot"
    REDIS_URL: str = "redis://localhost:6379"

    # ── AI ──
    ANTHROPIC_API_KEY: str = ""
    LLM_MODEL: str = "claude-sonnet-4-20250514"
    LLM_MAX_TOKENS: int = 1024

    # ── Vector DB ──
    PINECONE_API_KEY: str = ""
    PINECONE_INDEX: str = "geulbeot-saryo"

    # ── Firebase ──
    FIREBASE_CREDENTIALS_PATH: str = "./firebase-credentials.json"

    # ── 서신각 스케줄러 ──
    SEOSINGAK_REPLY_HOUR: int = 5          # 새벽 5시에 답장 생성
    SEOSINGAK_MIN_DELAY_HOURS: int = 12    # 최소 12시간 지연

    # ── CORS ──
    CORS_ORIGINS: list[str] = ["*"]

    # ── Rate Limit ──
    RATE_LIMIT_PER_MINUTE: int = 20

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
