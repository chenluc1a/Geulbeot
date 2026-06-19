"""
서신각 (書信閣) — 비동기 먹물 서신 REST 엔드포인트
🌙 밤의 정자에서 나누는 기별 교환

서신 상태 머신: draft → sent → queued → generating → sealed → opened → replied
"""
from uuid import UUID, uuid4
from datetime import datetime, timedelta

from fastapi import APIRouter, HTTPException

from app.models.schemas import (
    GibyeolRequest, GibyeolResponse,
    LetterSummary, LetterDetail, InboxResponse, SaryoSource,
)
from app.services.letter_scheduler import queue_letter_for_reply
from app.services.letter_composer import LetterComposer
from app.config import settings

router = APIRouter()

# ── 인메모리 서신 저장소 (DB 연동 전) ──
_letters_store: dict[str, dict] = {}


@router.post("/send", response_model=GibyeolResponse, status_code=201)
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
    now = datetime.now()

    # 인메모리 저장
    _letters_store[str(letter_id)] = {
        "id": letter_id,
        "character_id": req.character_id,
        "direction": "sent",
        "status": "queued",
        "content": req.content,
        "composed_at": now,
        "delivered_at": None,
        "opened_at": None,
        "saryo_sources": [],
        "letter_structure": None,
    }

    # 스케줄러 큐에 등록
    await queue_letter_for_reply(
        letter_id=str(letter_id),
        character_id=req.character_id,
        content=req.content,
    )

    # 예상 도착 시간 계산
    delivery_hour = settings.SEOSINGAK_REPLY_HOUR
    estimated = f"내일 새벽 {delivery_hour}시"

    return GibyeolResponse(
        id=letter_id,
        status="queued",
        message="기별이 발송되었사옵니다. 답신은 새벽에 도착합니다.",
        estimated_delivery=estimated,
    )


@router.get("/inbox", response_model=InboxResponse)
async def seosingak_inbox():
    """
    서신각 수신함 — 서신 목록 조회

    봉인(sealed) 상태 서신은 preview를 가려서 반환.
    """
    # 인물 이름 매핑
    char_names = {"sejong": "세종대왕", "yi_sun_sin": "이순신"}

    letters = []
    unread = 0

    for letter_data in _letters_store.values():
        status = letter_data["status"]
        content = letter_data["content"]

        # 봉인 상태면 미리보기 가림
        preview = "🔒 봉인된 서신" if status == "sealed" else content[:50]

        if status == "sealed":
            unread += 1

        letters.append(LetterSummary(
            id=letter_data["id"],
            character_id=letter_data["character_id"],
            character_name=char_names.get(letter_data["character_id"], "알 수 없음"),
            direction=letter_data["direction"],
            status=status,
            preview=preview,
            composed_at=letter_data["composed_at"],
            delivered_at=letter_data.get("delivered_at"),
            opened_at=letter_data.get("opened_at"),
        ))

    # 최신순 정렬
    letters.sort(key=lambda x: x.composed_at, reverse=True)

    return InboxResponse(
        letters=letters,
        total=len(letters),
        unread=unread,
    )


@router.post("/open/{letter_id}", response_model=LetterDetail)
async def seosingak_open(letter_id: UUID):
    """
    봉인 개봉 — 서신 열람

    서신 상태를 sealed → opened로 변경하고 본문 반환.
    봉인 개봉 시각(opened_at)을 기록한다.

    이미 opened 상태인 서신은 그대로 반환.
    """
    letter_data = _letters_store.get(str(letter_id))

    if not letter_data:
        raise HTTPException(status_code=404, detail="서신을 찾을 수 없사옵니다")

    # 상태 업데이트
    if letter_data["status"] == "sealed":
        letter_data["status"] = "opened"
        letter_data["opened_at"] = datetime.now()

    # 서신 구조
    structure = letter_data.get("letter_structure") or {
        "greeting": "",
        "body": letter_data["content"],
        "closing": "",
        "signature": "",
        "spacetime": "",
    }

    return LetterDetail(
        id=letter_data["id"],
        character_id=letter_data["character_id"],
        content=letter_data["content"],
        letter_structure=structure,
        saryo_sources=[
            SaryoSource(**s) for s in letter_data.get("saryo_sources", [])
        ],
        composed_at=letter_data["composed_at"],
        delivered_at=letter_data.get("delivered_at"),
    )
