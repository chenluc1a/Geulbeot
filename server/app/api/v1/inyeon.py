"""
인연의 뜰 API — 고민 매칭

POST /inyeon/bloom — 고민 텍스트 → 인물 매칭
GET  /inyeon/history — 매칭 히스토리
"""
from fastapi import APIRouter

from app.models.schemas import (
    InyeonBloomRequest, InyeonBloomResponse,
    InyeonHistoryItem, SaryoSource, CharacterProfile,
)
from app.services.character_matcher import CharacterMatcher

router = APIRouter()


@router.post("/bloom", response_model=InyeonBloomResponse)
async def inyeon_bloom(req: InyeonBloomRequest):
    """
    인연의 뜰 — 고민 심기 → 인물 매칭

    사용자가 고민을 심으면 꽃이 피어나고,
    그 향기를 따라 가장 적합한 글벗(역사 인물)이 찾아옵니다.
    """
    matcher = CharacterMatcher()
    result = await matcher.match(req.worry_text)

    character_data = result["character"]

    return InyeonBloomResponse(
        matched_character=CharacterProfile(**character_data),
        match_score=result["score"],
        match_reason=result["reason"],
        saryo_sources=[
            SaryoSource(
                saryo_id=s.get("saryo_id", ""),
                text=s.get("text", "")[:200],
                source=s.get("source", ""),
                relevance_score=s.get("relevance_score", 0),
            )
            for s in result.get("saryo_sources", [])
        ],
    )


@router.get("/history", response_model=list[InyeonHistoryItem])
async def inyeon_history():
    """
    인연의 뜰 — 과거 매칭 히스토리 조회

    TODO: DB 연동 후 실제 히스토리 반환
    """
    return []
