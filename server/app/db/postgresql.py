"""
PostgreSQL 비동기 연결 관리

연결 실패 시에도 서버가 기동되도록 graceful fallback 제공.
"""
import logging

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker

from app.config import settings

logger = logging.getLogger("geulbeot.db")

engine = None
async_session_factory = None
_db_available = False


async def init_db():
    """PostgreSQL 연결 초기화. 실패 시 로깅만 하고 서버 기동 유지."""
    global engine, async_session_factory, _db_available
    try:
        engine = create_async_engine(
            settings.DATABASE_URL,
            echo=settings.DEBUG,
            pool_size=5,
            max_overflow=10,
        )
        async_session_factory = async_sessionmaker(
            engine, class_=AsyncSession, expire_on_commit=False
        )
        # 연결 테스트
        async with engine.begin() as conn:
            await conn.execute(
                __import__("sqlalchemy").text("SELECT 1")
            )
        _db_available = True
        logger.info("✅ PostgreSQL 연결 성공")
    except Exception as e:
        _db_available = False
        logger.warning(f"⚠️ PostgreSQL 연결 실패 (서버는 계속 기동): {e}")


async def close_db():
    """PostgreSQL 연결 종료."""
    global engine, _db_available
    if engine:
        await engine.dispose()
        _db_available = False
        logger.info("PostgreSQL 연결 종료")


def is_db_available() -> bool:
    """DB 사용 가능 여부 확인."""
    return _db_available


async def get_session() -> AsyncSession:
    """DB 세션 생성. DB 미연결 시 예외 발생."""
    if not _db_available or async_session_factory is None:
        raise RuntimeError("PostgreSQL이 연결되지 않았습니다")
    async with async_session_factory() as session:
        yield session
