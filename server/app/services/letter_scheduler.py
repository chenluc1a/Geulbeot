"""
LetterScheduler — 서신각 비동기 답장 스케줄러

APScheduler 크론 기반으로 새벽에 답장을 생성한다.
서신 상태 머신: sent → queued → generating → sealed

[주의] 서신각 응답을 즉시 반환하면 안 됨 (claude.md 안티패턴).
반드시 12시간+ 지연 후 letter_scheduler를 통해야 한다.
"""
import logging
from datetime import datetime

from app.config import settings

logger = logging.getLogger("geulbeot.scheduler")

_scheduler = None


def start_scheduler():
    """서신각 답장 스케줄러 시작"""
    global _scheduler
    try:
        from apscheduler.schedulers.asyncio import AsyncIOScheduler

        _scheduler = AsyncIOScheduler()
        _scheduler.add_job(
            _generate_replies,
            "cron",
            hour=settings.SEOSINGAK_REPLY_HOUR,
            minute=0,
            id="seosingak_reply_job",
            name="서신각 답장 생성",
            replace_existing=True,
        )
        _scheduler.start()
        logger.info(
            f"✅ 서신각 스케줄러 시작 — "
            f"매일 {settings.SEOSINGAK_REPLY_HOUR}시에 답장 생성"
        )
    except Exception as e:
        logger.warning(f"⚠️ 스케줄러 시작 실패 (서버는 계속 기동): {e}")


def stop_scheduler():
    """스케줄러 종료"""
    global _scheduler
    if _scheduler:
        _scheduler.shutdown(wait=False)
        logger.info("서신각 스케줄러 종료")


async def _generate_replies():
    """
    큐에 있는 서신(status='queued')에 대해 AI 답장 생성.

    흐름:
    1. DB에서 status='queued' 서신 조회
    2. 각 서신에 대해:
       a. status → 'generating'
       b. RAG 검색 + 서신각 프롬프트 + LLM 호출
       c. LetterComposer로 서신 형식 구성
       d. 답장 서신 저장 (direction='received', status='sealed')
       e. 원본 서신 status → 'replied'
    3. FCM 푸시 알림 전송
    """
    logger.info(f"[LetterScheduler] 답장 생성 시작 — {datetime.now()}")

    # TODO: DB 연동 후 실제 구현
    # from app.db.postgresql import get_session
    # from app.services.rag_pipeline import RAGPipeline
    # from app.services.seosingak_prompt import SeosingakPromptAssembler
    # from app.services.persona_engine import PersonaEngine
    # from app.services.letter_composer import LetterComposer

    logger.info("[LetterScheduler] 답장 생성 완료 (현재 stub)")


async def queue_letter_for_reply(letter_id: str, character_id: str, content: str):
    """
    서신을 답장 생성 큐에 등록.

    즉시 답장을 생성하지 않고, 스케줄러가 새벽에 일괄 처리.
    최소 SEOSINGAK_MIN_DELAY_HOURS 이후에 답장.
    """
    logger.info(
        f"[LetterScheduler] 서신 큐 등록 — "
        f"letter_id={letter_id}, character={character_id}"
    )
    # TODO: DB에 status='queued'로 업데이트
