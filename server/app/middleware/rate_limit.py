"""
Rate Limit 미들웨어 (간이 구현)

Redis 기반 분당 요청 제한. Redis 미연결 시 제한 없이 통과.
"""
import time
import logging

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse

from app.config import settings
from app.db.redis_client import get_redis, is_redis_available

logger = logging.getLogger("geulbeot.ratelimit")


class RateLimitMiddleware(BaseHTTPMiddleware):
    """분당 요청 제한 미들웨어"""

    async def dispatch(self, request: Request, call_next):
        # health 체크는 제한 없음
        if request.url.path in ("/health", "/docs", "/openapi.json", "/redoc"):
            return await call_next(request)

        # Redis 미연결 시 제한 없이 통과
        if not is_redis_available():
            return await call_next(request)

        redis = get_redis()
        if redis is None:
            return await call_next(request)

        # 클라이언트 식별 (IP 기반)
        client_ip = request.client.host if request.client else "unknown"
        key = f"rate_limit:{client_ip}"

        try:
            current = await redis.get(key)
            if current and int(current) >= settings.RATE_LIMIT_PER_MINUTE:
                return JSONResponse(
                    status_code=429,
                    content={
                        "detail": "요청이 너무 잦사옵니다. 잠시 후 다시 시도해주세요.",
                        "retry_after_seconds": 60,
                    },
                )

            pipe = redis.pipeline()
            pipe.incr(key)
            pipe.expire(key, 60)
            await pipe.execute()

        except Exception as e:
            # Redis 에러 시 제한 없이 통과
            logger.warning(f"Rate limit 체크 실패: {e}")

        return await call_next(request)
