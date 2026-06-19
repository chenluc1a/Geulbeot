"""
서신각 (書信閣) — 비동기 먹물 서신 REST 엔드포인트
🌙 밤의 정자에서 나누는 기별 교환
"""
from uuid import UUID, uuid4
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

router = APIRouter()


# ── Schemas ──

class GibyeolRequest(BaseModel):
    """기별 올리기 (서신 발송) 요청"""
    character_id: str = Field(..., example="sejong")
    content: str = Field(..., min_length=1, max_length=500,
        example="전하께 여쭤옵기 황송하오나, 새로운 일을 도모하려 하는데 주변의 만류가 극심하여...")


class LetterSummary(BaseModel):
    """수신함 서신 요약"""
    id: UUID
    character_id: str
    character_name: str
    direction: str          # 'sent' | 'received'
    status: str             # draft|sent|queued|generating|sealed|opened|replied
    preview: str            # 첫 50자
    composed_at: datetime
    delivered_at: datetime | None
    opened_at: datetime | None


class LetterDetail(BaseModel):
    """서신 상세 (봉인 개봉 후)"""
    id: UUID
    character_id: str
    content: str
    letter_structure: dict  # {greeting, body, closing, signature, spacetime}
    saryo_sources: list[dict]
    composed_at: datetime
    delivered_at: datetime | None


class InboxResponse(BaseModel):
    """수신함 응답"""
    letters: list[LetterSummary]
    total: int
    unread: int


# ── Endpoints ──

@router.post("/send", status_code=201)
async def gibyeol_send(req: GibyeolRequest):
    """
    기별 올리기 — 먹물 서신 발송

    서신각 비동기 흐름:
    1. 사용자가 기별을 올림 (이 엔드포인트)
    2. 서신 상태: sent → queued
    3. letter_scheduler가 새벽에 답장 생성 (generating → sealed)
    4. FCM 푸시: "서신각에 기별이 도착하였사옵니다"
    5. 사용자가 봉인 개봉 (POST /seosingak/open/{id})
    """
    letter_id = uuid4()

    # TODO: DB 저장 — seosingak_letters 테이블
    # direction='sent', status='sent'

    # TODO: 큐에 등록 — status → 'queued'
    # letter_scheduler가 SEOSINGAK_REPLY_HOUR 시에 처리

    return {
        "id": letter_id,
        "status": "queued",
        "message": "기별이 발송되었사옵니다. 답신은 새벽에 도착합니다.",
        "estimated_delivery": "내일 새벽 5시",
    }


@router.get("/inbox", response_model=InboxResponse)
async def seosingak_inbox():
    """
    서신각 수신함 — 서신 목록 조회

    봉인(sealed) 상태 서신은 preview를 가려서 반환.
    """
    # TODO: DB 조회 — user_id 기준, 최신순 정렬

    return InboxResponse(
        letters=[],
        total=0,
        unread=0,
    )


@router.post("/open/{letter_id}", response_model=LetterDetail)
async def seosingak_open(letter_id: UUID):
    """
    봉인 개봉 — 서신 열람

    서신 상태를 sealed → opened로 변경하고 본문 반환.
    봉인 개봉 시각(opened_at)을 기록한다.

    이미 opened 상태인 서신은 그대로 반환.
    """
    # TODO: DB 조회 + 상태 업데이트
    # status: sealed → opened
    # opened_at: NOW()

    raise HTTPException(status_code=404, detail="서신을 찾을 수 없사옵니다")
