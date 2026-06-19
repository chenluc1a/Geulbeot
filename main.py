"""
글벗 — FastAPI 서버 엔트리포인트
이중 모드 체계: 담소당(WebSocket) + 서신각(REST+스케줄러)
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.db.postgresql import init_db, close_db
from app.db.redis_client import init_redis, close_redis
from app.api.v1 import damsodang, seosingak, inyeon, character, auth
from app.api.websocket import damsodang_ws
from app.services.letter_scheduler import start_scheduler, stop_scheduler


@asynccontextmanager
async def lifespan(app: FastAPI):
    """서버 시작/종료 시 리소스 관리"""
    # ── Startup ──
    await init_db()
    await init_redis()
    start_scheduler()
    print("🏛️ 글벗 서버 시작 — 담소당 + 서신각 준비 완료")
    yield
    # ── Shutdown ──
    stop_scheduler()
    await close_redis()
    await close_db()
    print("🌙 글벗 서버 종료")


app = FastAPI(
    title="글벗 API",
    description="한국 역사 사료 기반 RAG 페르소나 챗봇 — 이중 모드(담소당/서신각)",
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

# ── REST 라우터 등록 ──
app.include_router(auth.router, prefix="/api/v1/auth", tags=["인증"])
app.include_router(character.router, prefix="/api/v1/character", tags=["인물"])
app.include_router(inyeon.router, prefix="/api/v1/inyeon", tags=["인연의 뜰"])
app.include_router(damsodang.router, prefix="/api/v1/damsodang", tags=["담소당"])
app.include_router(seosingak.router, prefix="/api/v1/seosingak", tags=["서신각"])

# ── WebSocket 등록 ──
app.include_router(damsodang_ws.router, tags=["담소당 WebSocket"])


@app.get("/health")
async def health():
    return {"status": "ok", "service": "geulbeot", "mode": "dual"}
