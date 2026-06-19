"""
인물 프로필 API — GET /character/{id}
"""
from fastapi import APIRouter, HTTPException

from app.models.schemas import CharacterProfile

router = APIRouter()

# ── 초기 인물 데이터 (DB 연동 전 하드코딩) ──

CHARACTERS_DATA = {
    "sejong": CharacterProfile(
        id="sejong",
        name="세종대왕",
        era="1397–1450",
        description="백성을 위한 문자를 만든 성군. 반대를 무릅쓰고 혁신을 이뤄낸 리더.",
        portrait_url=None,
        color_hex="#2D5016",
        hanja="世",
        saryo_count=200,
        damsodang_tone_summary="허허, ~하였소, ~이오 (자연체, 따뜻한 스승)",
        seosingak_tone_summary="~하였사옵니다, ~하옵기를 (격식체, 깊은 사유)",
    ),
    "yi_sun_sin": CharacterProfile(
        id="yi_sun_sin",
        name="이순신",
        era="1545–1598",
        description="23전 23승의 불패 장군. 고난 속에서도 뜻을 굽히지 않은 충신.",
        portrait_url=None,
        color_hex="#1A3A5C",
        hanja="李",
        saryo_count=200,
        damsodang_tone_summary="~하시오, ~하였소 (자연체, 단호한 장수)",
        seosingak_tone_summary="~하였소이다, ~하옵니다 (격식체, 비장한 서신)",
    ),
}


@router.get("/{character_id}", response_model=CharacterProfile)
async def get_character(character_id: str):
    """
    인물 프로필 조회.

    MVP 인물: sejong (세종대왕), yi_sun_sin (이순신)
    """
    character = CHARACTERS_DATA.get(character_id)
    if not character:
        raise HTTPException(
            status_code=404,
            detail=f"인물 '{character_id}'을(를) 찾을 수 없습니다. "
                   f"사용 가능: {', '.join(CHARACTERS_DATA.keys())}"
        )
    return character


@router.get("/", response_model=list[CharacterProfile])
async def list_characters():
    """전체 인물 목록 조회."""
    return list(CHARACTERS_DATA.values())
