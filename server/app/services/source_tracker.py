"""
SourceTracker — 사료 출처 추적 모듈

AI 응답에서 사용된 사료의 원문 위치를 추출하여
담소당 사료 카드 / 서신각 참조 서찰로 반환.
"""
import logging

logger = logging.getLogger("geulbeot.source_tracker")


class SourceTracker:
    """사료 출처 추적기"""

    def extract_sources(
        self, response_text: str, saryo_results: list[dict]
    ) -> list[dict]:
        """
        AI 응답 텍스트와 RAG 검색 결과를 비교하여
        실제로 응답에 활용된 사료 출처를 반환.

        Returns:
            list[dict]: [{saryo_id, text, source, relevance_score}, ...]
        """
        if not saryo_results:
            return []

        # 간이 추적: 검색된 사료 중 응답 텍스트와 키워드가 겹치는 것을 추출
        used_sources = []
        for saryo in saryo_results:
            # 사료의 핵심 키워드가 응답에 등장하는지 확인
            saryo_text = saryo.get("text", "")
            saryo_keywords = self._extract_keywords(saryo_text)

            overlap_count = sum(
                1 for kw in saryo_keywords
                if kw in response_text
            )

            if overlap_count >= 1 or saryo.get("relevance_score", 0) > 0.7:
                used_sources.append({
                    "saryo_id": saryo.get("saryo_id", "unknown"),
                    "text": saryo_text[:200],  # 미리보기 200자
                    "source": saryo.get("source", "출처 미상"),
                    "relevance_score": saryo.get("relevance_score", 0.0),
                })

        # 점수 높은 순 정렬
        used_sources.sort(key=lambda x: x["relevance_score"], reverse=True)

        logger.info(f"[SourceTracker] {len(saryo_results)}건 검색 → {len(used_sources)}건 추적")
        return used_sources

    def _extract_keywords(self, text: str, min_length: int = 2) -> list[str]:
        """텍스트에서 핵심 키워드 추출 (간이)"""
        # 조사·어미 제거 후 2글자 이상 단어 추출
        words = text.replace(",", " ").replace(".", " ").split()
        return [w for w in words if len(w) >= min_length][:10]
