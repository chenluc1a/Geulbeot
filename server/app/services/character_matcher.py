"""
CharacterMatcher — 인연의 뜰 인물 매칭 엔진

사용자의 고민 텍스트를 분석하여 가장 적합한 역사 인물을 매칭.
QueryAnalyzer + 인물별 사료 벡터 유사도로 매칭.
"""
import logging
from app.services.rag_pipeline import RAGPipeline
from app.services.tone_adapter import Mode

logger = logging.getLogger("geulbeot.matcher")

# ── 인물 데이터 ──

CHARACTERS = {
    "sejong": {
        "id": "sejong",
        "name": "세종대왕",
        "era": "1397–1450",
        "description": "백성을 위한 문자를 만든 성군. 반대를 무릅쓰고 혁신을 이뤄낸 리더.",
        "portrait_url": None,
        "color_hex": "#2D5016",
        "hanja": "世",
        "saryo_count": 200,
        "damsodang_tone_summary": "허허, ~하였소, ~이오 (자연체, 따뜻한 스승)",
        "seosingak_tone_summary": "~하였사옵니다, ~하옵기를 (격식체, 깊은 사유)",
        "keywords": ["혁신", "반대", "도전", "학문", "백성", "교육", "리더십", "결단", "창제", "언어"],
    },
    "yi_sun_sin": {
        "id": "yi_sun_sin",
        "name": "이순신",
        "era": "1545–1598",
        "description": "23전 23승의 불패 장군. 고난 속에서도 뜻을 굽히지 않은 충신.",
        "portrait_url": None,
        "color_hex": "#1A3A5C",
        "hanja": "李",
        "saryo_count": 200,
        "damsodang_tone_summary": "~하시오, ~하였소 (자연체, 단호한 장수)",
        "seosingak_tone_summary": "~하였소이다, ~하옵니다 (격식체, 비장한 서신)",
        "keywords": ["고난", "용기", "인내", "책임", "전략", "충성", "외로움", "가족", "극복", "위기"],
    },
}


class CharacterMatcher:
    """인물 매칭 엔진"""

    def __init__(self):
        self._rag = RAGPipeline()

    async def match(self, worry_text: str) -> dict:
        """
        고민 텍스트로 최적 인물 매칭.

        매칭 로직:
        1. 고민 키워드 추출
        2. 인물별 키워드 매칭 점수
        3. RAG 검색으로 관련 사료 수 비교
        4. 종합 점수로 최적 인물 선정

        Returns:
            {character: CharacterProfile, score: float, reason: str, saryo_sources: list}
        """
        best_match = None
        best_score = 0
        best_sources = []

        for char_id, char_data in CHARACTERS.items():
            # 키워드 매칭 점수
            keyword_score = self._keyword_score(worry_text, char_data["keywords"])

            # RAG 검색
            saryo_results = await self._rag.retrieve(
                query=worry_text,
                character_id=char_id,
                mode=Mode.DAMSODANG,
                top_k=3,
            )

            # 사료 유사도 평균
            saryo_avg = (
                sum(s.get("relevance_score", 0) for s in saryo_results) / len(saryo_results)
                if saryo_results
                else 0
            )

            # 종합 점수
            total_score = keyword_score * 0.4 + saryo_avg * 0.6

            logger.info(
                f"[CharacterMatcher] {char_id}: "
                f"keyword={keyword_score:.2f}, saryo_avg={saryo_avg:.2f}, "
                f"total={total_score:.2f}"
            )

            if total_score > best_score:
                best_score = total_score
                best_match = char_data
                best_sources = saryo_results

        if best_match is None:
            best_match = CHARACTERS["sejong"]
            best_score = 0.5
            best_sources = await self._rag.retrieve("", "sejong", Mode.DAMSODANG, 3)

        # 매칭 이유 생성
        reason = self._generate_reason(worry_text, best_match, best_sources)

        return {
            "character": {k: v for k, v in best_match.items() if k != "keywords"},
            "score": round(best_score, 3),
            "reason": reason,
            "saryo_sources": best_sources[:3],
        }

    def _keyword_score(self, text: str, keywords: list[str]) -> float:
        """키워드 매칭 점수 (0~1)"""
        if not keywords:
            return 0
        matches = sum(1 for kw in keywords if kw in text)
        return min(matches / 3, 1.0)  # 3개 이상 매칭이면 만점

    def _generate_reason(
        self, worry_text: str, character: dict, saryo_sources: list[dict]
    ) -> str:
        """매칭 이유 텍스트 생성"""
        name = character["name"]
        if saryo_sources:
            source_text = saryo_sources[0].get("source", "")
            return (
                f"그대의 고민과 비슷한 상황을 {name}도 겪었습니다. "
                f"{source_text}에 기록된 사료를 바탕으로 깊은 대화가 가능합니다."
            )
        return f"{name}이(가) 그대의 고민에 가장 적합한 벗입니다."
