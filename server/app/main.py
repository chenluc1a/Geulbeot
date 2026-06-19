"""
글벗 — FastAPI 서버 엔트리포인트
이중 모드 체계: 담소당(WebSocket) + 서신각(REST+스케줄러)
"""
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.db.postgresql import init_db, close_db
from app.db.redis_client import init_redis, close_redis
from app.api.v1 import damsodang, seosingak, inyeon, character, auth
from app.api.websocket import damsodang_ws
from app.services.letter_scheduler import start_scheduler, stop_scheduler
from app.middleware.rate_limit import RateLimitMiddleware

# ── 로깅 설정 ──
logging.basicConfig(
    level=logging.INFO if settings.DEBUG else logging.WARNING,
    format="%(asctime)s | %(name)s | %(levelname)s | %(message)s",
)
logger = logging.getLogger("geulbeot")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """서버 시작/종료 시 리소스 관리"""
    # ── Startup ──
    await init_db()
    await init_redis()
    start_scheduler()
    logger.info("🏛️ 글벗 서버 시작 — 담소당 + 서신각 준비 완료")
    logger.info(f"   📖 Swagger UI: http://localhost:8000/docs")
    logger.info(f"   💊 Health:     http://localhost:8000/health")
    yield
    # ── Shutdown ──
    stop_scheduler()
    await close_redis()
    await close_db()
    logger.info("🌙 글벗 서버 종료")


app = FastAPI(
    title="글벗 API",
    description=(
        "한국 역사 사료 기반 RAG 페르소나 챗봇 — 이중 모드(담소당/서신각)\n\n"
        "## 모드 설명\n"
        "- ☀️ **담소당 (談笑堂)**: 낮의 대청마루에서 실시간 필담으로 글담을 나누는 모드\n"
        "- 🌙 **서신각 (書信閣)**: 밤의 정자에서 먹물 서신으로 기별을 교환하는 모드\n\n"
        "## MVP 인물\n"
        "- 🟢 세종대왕 (sejong): 조선왕조실록 기반\n"
        "- 🔵 이순신 (yi_sun_sin): 난중일기 기반"
    ),
    version="0.1.0",
    lifespan=lifespan,
)

# ── CORS ──
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Rate Limit ──
app.add_middleware(RateLimitMiddleware)

# ── REST 라우터 등록 ──
app.include_router(auth.router, prefix="/api/v1/auth", tags=["인증"])
app.include_router(character.router, prefix="/api/v1/character", tags=["인물"])
app.include_router(inyeon.router, prefix="/api/v1/inyeon", tags=["인연의 뜰"])
app.include_router(damsodang.router, prefix="/api/v1/damsodang", tags=["담소당 ☀️"])
app.include_router(seosingak.router, prefix="/api/v1/seosingak", tags=["서신각 🌙"])

# ── WebSocket 등록 ──
app.include_router(damsodang_ws.router, tags=["담소당 WebSocket"])


@app.get("/health", tags=["시스템"])
async def health():
    """서버 상태 확인"""
    from app.db.postgresql import is_db_available
    from app.db.redis_client import is_redis_available as is_redis_ok

    return {
        "status": "ok",
        "service": "geulbeot",
        "mode": "dual",
        "infrastructure": {
            "postgresql": "connected" if is_db_available() else "disconnected",
            "redis": "connected" if is_redis_ok() else "disconnected",
        },
        "api_key_configured": bool(settings.ANTHROPIC_API_KEY),
    }
