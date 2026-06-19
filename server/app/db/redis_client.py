"""
Redis 비동기 연결 관리

담소당 세션 캐시, Rate Limit 카운터 등에 사용.
연결 실패 시에도 서버가 기동되도록 graceful fallback 제공.
"""
import logging

from app.config import settings

logger = logging.getLogger("geulbeot.redis")

redis_client = None
_redis_available = False


async def init_redis():
    """Redis 연결 초기화. 실패 시 로깅만 하고 서버 기동 유지."""
    global redis_client, _redis_available
    try:
        import redis.asyncio as aioredis
        redis_client = aioredis.from_url(
            settings.REDIS_URL,
            encoding="utf-8",
            decode_responses=True,
        )
        # 연결 테스트
        await redis_client.ping()
        _redis_available = True
        logger.info("✅ Redis 연결 성공")
    except Exception as e:
        _redis_available = False
        logger.warning(f"⚠️ Redis 연결 실패 (서버는 계속 기동): {e}")


async def close_redis():
    """Redis 연결 종료."""
    global redis_client, _redis_available
    if redis_client:
        await redis_client.close()
        _redis_available = False
        logger.info("Redis 연결 종료")


def is_redis_available() -> bool:
    """Redis 사용 가능 여부 확인."""
    return _redis_available


def get_redis():
    """Redis 클라이언트 반환. 미연결 시 None."""
    return redis_client if _redis_available else None
