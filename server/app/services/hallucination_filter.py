"""
HallucinationFilter — 환각 방지 필터 v1

사료 미근거 발언을 감지·차단·로깅.

[연구 노트] 이 모듈은 석사 논문 RQ3(역사 특화 환각 탐지)의 핵심 실험 대상.
환각 발생 시 반드시 로그를 남길 것.
"""
import logging

logger = logging.getLogger("geulbeot.hallucination")

# 환각 거절 응답 (모드별)
REFUSAL_RESPONSES = {
    "damsodang": "이에 대해서는 기록에 남아 있지 않소. 다른 이야기를 나누어 보겠소.",
    "seosingak": "이에 대한 기록이 남아 있지 않사옵니다. 다른 말씀을 전해주시면 사유하여 답을 올리겠사옵니다.",
}


class HallucinationFilter:
    """환각 필터 — 사료 미근거 응답 차단"""

    def __init__(self, similarity_threshold: float = 0.3):
        self.similarity_threshold = similarity_threshold

    async def filter(
        self,
        response_text: str,
        saryo_results: list[dict],
        mode: str = "damsodang",
    ) -> str:
        """
        AI 응답이 사료에 근거하는지 검증.

        검증 로직 (v1):
        1. RAG 검색 결과가 전혀 없으면 → 거절 응답
        2. 검색 결과가 있지만 유사도가 모두 낮으면 → 경고 로깅
        3. 정상이면 원본 응답 반환

        Returns:
            검증된 응답 텍스트 (거절 응답으로 대체될 수 있음)
        """
        # 1. RAG 결과 없음 → 거절
        if not saryo_results:
            logger.warning(
                f"[HallucinationFilter] 사료 검색 결과 0건 — 거절 응답 반환"
            )
            return REFUSAL_RESPONSES.get(mode, REFUSAL_RESPONSES["damsodang"])

        # 2. 유사도 검증
        max_score = max(
            s.get("relevance_score", 0) for s in saryo_results
        )

        if max_score < self.similarity_threshold:
            logger.warning(
                f"[HallucinationFilter] 최고 유사도 {max_score:.3f} < "
                f"임계치 {self.similarity_threshold} — 환각 위험"
            )
            # v1에서는 경고만, v2에서 차단 로직 추가
            # 연구용 로그: 환각 의심 사례 기록
            logger.info(
                f"[연구기록] 환각 의심 — "
                f"응답 길이: {len(response_text)}, "
                f"최고 유사도: {max_score:.3f}, "
                f"검색 건수: {len(saryo_results)}"
            )

        return response_text
