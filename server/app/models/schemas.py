"""
글벗 Pydantic 스키마 — API 요청/응답 모델 정의

네이밍 규칙 (claude.md 준수):
- 담소당 메시지 = pildam (필담)
- 서신각 서신 = gibyeol/meokmul_letter (기별/먹물 서신)
- 사료 출처 = chamjo_seochal (참조 서찰)
- 인연의 뜰 매칭 = inyeon_match
"""
from uuid import UUID
from datetime import datetime

from pydantic import BaseModel, Field


# ══════════════════════════════════════
# 공통
# ══════════════════════════════════════

class SaryoSource(BaseModel):
    """사료 출처 (참조 서찰)"""
    saryo_id: str
    text: str
    source: str              # "세종실록 25년 12월"
    relevance_score: float


class CharacterProfile(BaseModel):
    """인물 프로필"""
    id: str
    name: str
    era: str
    description: str
    portrait_url: str | None = None
    color_hex: str
    hanja: str
    saryo_count: int = 0
    damsodang_tone_summary: str
    seosingak_tone_summary: str


# ══════════════════════════════════════
# 담소당 (실시간 글담)
# ══════════════════════════════════════

class PildamRequest(BaseModel):
    """담소당 필담 메시지 요청"""
    character_id: str = Field(..., example="sejong")
    session_id: UUID | None = None
    content: str = Field(
        ..., min_length=1, max_length=1000,
        example="새로운 도전을 하고 싶은데 반대가 심합니다"
    )


class PildamResponse(BaseModel):
    """담소당 필담 응답"""
    session_id: UUID
    content: str
    saryo_sources: list[SaryoSource]
    character_id: str
    token_count: int


# ══════════════════════════════════════
# 서신각 (비동기 먹물 서신)
# ══════════════════════════════════════

class GibyeolRequest(BaseModel):
    """기별 올리기 (서신 발송) 요청"""
    character_id: str = Field(..., example="sejong")
    content: str = Field(
        ..., min_length=1, max_length=500,
        example="전하께 여쭤옵기 황송하오나, 새로운 일을 도모하려 하는데 주변의 만류가 극심하여..."
    )


class GibyeolResponse(BaseModel):
    """기별 올리기 응답"""
    id: UUID
    status: str
    message: str
    estimated_delivery: str


class LetterSummary(BaseModel):
    """수신함 서신 요약"""
    id: UUID
    character_id: str
    character_name: str
    direction: str          # 'sent' | 'received'
    status: str             # draft|sent|queued|generating|sealed|opened|replied
    preview: str            # 첫 50자
    composed_at: datetime
    delivered_at: datetime | None = None
    opened_at: datetime | None = None


class LetterDetail(BaseModel):
    """서신 상세 (봉인 개봉 후)"""
    id: UUID
    character_id: str
    content: str
    letter_structure: dict  # {greeting, body, closing, signature, spacetime}
    saryo_sources: list[SaryoSource]
    composed_at: datetime
    delivered_at: datetime | None = None


class InboxResponse(BaseModel):
    """수신함 응답"""
    letters: list[LetterSummary]
    total: int
    unread: int


# ══════════════════════════════════════
# 인연의 뜰
# ══════════════════════════════════════

class InyeonBloomRequest(BaseModel):
    """인연의 뜰 — 고민 심기 요청"""
    worry_text: str = Field(
        ..., min_length=1, max_length=200,
        example="새로운 도전을 하고 싶은데, 주변의 반대가 심해서 자신감이 흔들립니다"
    )


class InyeonBloomResponse(BaseModel):
    """인연의 뜰 — 매칭 결과"""
    matched_character: CharacterProfile
    match_score: float
    match_reason: str
    saryo_sources: list[SaryoSource]


class InyeonHistoryItem(BaseModel):
    """인연의 뜰 — 매칭 히스토리 아이템"""
    id: UUID
    worry_text: str
    matched_character_id: str
    matched_character_name: str
    match_score: float
    selected_mode: str | None = None
    created_at: datetime
