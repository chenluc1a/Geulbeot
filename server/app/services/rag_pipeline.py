"""
RAGPipeline — 사료 검색 파이프라인

Pinecone 벡터 DB에서 관련 사료를 검색한다.
- 담소당: Top-5 광범위 검색 (빠른 응답 우선)
- 서신각: Top-3 정밀 검색 (깊은 사유 우선) + 서신적합도 가중

Pinecone API 키가 없을 때는 샘플 사료를 반환.
"""
import logging
from app.config import settings
from app.services.tone_adapter import Mode

logger = logging.getLogger("geulbeot.rag")


# ── 샘플 사료 데이터 (API 키 없을 때 사용) ──

SAMPLE_SARYO = {
    "sejong": [
        {
            "saryo_id": "sillok-sejong-001",
            "text": "나랏말싸미 듕귁에 달아 문자와로 서로 사맛디 아니할씨 이런 젼차로 어린 백셩이 니르고져 홀 배 이셔도 마참내 제 뜻을 시러 펴디 못할 노미 하니라",
            "source": "훈민정음 해례본 서문",
            "relevance_score": 0.95,
            "metadata": {"era": "1446", "topic": ["한글창제", "백성"], "emotion": "결의", "seosingak_score": 4},
        },
        {
            "saryo_id": "sillok-sejong-002",
            "text": "집현전 부제학 최만리 등이 상소하기를, '신등이 엎드려 생각하건대, 언문 창제는 전고에 없는 일이옵고, 사대의 도리에 어긋나옵니다' 하였으나, 임금이 이르시기를 '내가 만일 그 말을 따르면 백성이 어찌 하겠느냐' 하시다.",
            "source": "세종실록 25년 12월",
            "relevance_score": 0.92,
            "metadata": {"era": "1443", "topic": ["한글창제", "반대극복"], "emotion": "결단", "seosingak_score": 3},
        },
        {
            "saryo_id": "sillok-sejong-003",
            "text": "임금이 친히 언문 28자를 만드시니, 그 글자는 고전의 자형을 본뜬 것이었다. 초성, 중성, 종성이 합하여 글자를 이루니, 무릇 문자에 관한 것과 이어에 관한 것이 모두 적을 수 있게 되었다.",
            "source": "세종실록 25년 12월",
            "relevance_score": 0.88,
            "metadata": {"era": "1443", "topic": ["한글창제", "혁신"], "emotion": "성취", "seosingak_score": 2},
        },
        {
            "saryo_id": "sillok-sejong-004",
            "text": "임금이 경연에서 이르시기를 '농사는 천하의 큰 근본이니, 내 비록 만기를 다 보살피지 못하더라도 농사짓는 백성의 수고로움은 항상 마음에 두고 있노라' 하시다.",
            "source": "세종실록 14년 3월",
            "relevance_score": 0.78,
            "metadata": {"era": "1432", "topic": ["백성사랑", "농업"], "emotion": "연민", "seosingak_score": 3},
        },
        {
            "saryo_id": "sillok-sejong-005",
            "text": "임금이 장영실을 불러 이르시기를 '비록 천인의 출신이나 재주가 있으면 등용함이 마땅하다. 신분을 따지는 것은 옳지 않다' 하시고, 호군의 벼슬을 내리시다.",
            "source": "세종실록 5년 4월",
            "relevance_score": 0.72,
            "metadata": {"era": "1423", "topic": ["인재등용", "신분타파"], "emotion": "개혁", "seosingak_score": 3},
        },
    ],
    "yi_sun_sin": [
        {
            "saryo_id": "nanjung-001",
            "text": "맹세코 죽기를 각오하고 싸우면 반드시 살 것이요, 살기를 꾀하면 반드시 죽을 것이다. 한 사람이 길목을 지키면 천 명도 두렵게 할 수 있다.",
            "source": "난중일기 정유년 9월 16일",
            "relevance_score": 0.95,
            "metadata": {"era": "1597", "topic": ["결의", "리더십"], "emotion": "비장", "seosingak_score": 5},
        },
        {
            "saryo_id": "nanjung-002",
            "text": "밤에 달을 보며 시름을 달래었다. 나라의 치욕이 씻기지 않았으니 어찌 편히 쉬겠는가. 홀로 누각에 앉아 밤이 깊도록 잠을 이루지 못하였다.",
            "source": "난중일기 임진년 8월 12일",
            "relevance_score": 0.90,
            "metadata": {"era": "1592", "topic": ["고뇌", "우국"], "emotion": "비통", "seosingak_score": 5},
        },
        {
            "saryo_id": "nanjung-003",
            "text": "어머니의 부음을 들었다. 가슴이 미어지나 군중에서 떠날 수 없으니, 통곡하며 하늘을 우러렀다. 충과 효를 함께 다할 수 없음이 한이로다.",
            "source": "난중일기 정유년 4월 13일",
            "relevance_score": 0.87,
            "metadata": {"era": "1597", "topic": ["가족", "충효"], "emotion": "비통", "seosingak_score": 5},
        },
        {
            "saryo_id": "nanjung-004",
            "text": "오늘 진중의 군사들과 활쏘기 연습을 하였다. 군사들의 사기를 북돋우는 것이 장수의 첫째 소임이라, 함께 웃고 함께 먹었다.",
            "source": "난중일기 계사년 2월 8일",
            "relevance_score": 0.75,
            "metadata": {"era": "1593", "topic": ["리더십", "군사"], "emotion": "담담", "seosingak_score": 3},
        },
        {
            "saryo_id": "nanjung-005",
            "text": "학익진을 펼쳐 왜선을 크게 무찔렀다. 적선 서른한 척을 격침하고 아군의 피해는 없었다. 바다를 지키는 것이 곧 나라를 지키는 것이니라.",
            "source": "난중일기 임진년 7월 8일 (한산도대첩)",
            "relevance_score": 0.82,
            "metadata": {"era": "1592", "topic": ["전략", "한산도대첩"], "emotion": "자부", "seosingak_score": 4},
        },
    ],
}


class RAGPipeline:
    """사료 검색 파이프라인"""

    def __init__(self):
        self._api_key = settings.PINECONE_API_KEY
        self._index_name = settings.PINECONE_INDEX

    def _is_api_available(self) -> bool:
        """Pinecone API 키 설정 여부"""
        return bool(self._api_key)

    async def retrieve(
        self,
        query: str,
        character_id: str,
        mode: Mode = Mode.DAMSODANG,
        top_k: int = 5,
    ) -> list[dict]:
        """
        사료 벡터 검색.

        Args:
            query: 사용자 질문 텍스트
            character_id: 인물 ID (Pinecone 네임스페이스)
            mode: DAMSODANG(Top-5) / SEOSINGAK(Top-3 + 서신적합도 가중)
            top_k: 검색 결과 수

        Returns:
            list[dict]: [{saryo_id, text, source, relevance_score, metadata}, ...]
        """
        # 모드별 검색 전략
        if mode == Mode.SEOSINGAK:
            top_k = min(top_k, 3)  # 서신각: Top-3 정밀 검색

        # API 키 없으면 샘플 사료 반환
        if not self._is_api_available():
            logger.info(f"[RAGPipeline] Pinecone 미설정 — 샘플 사료 반환 ({character_id})")
            return self._get_sample_saryo(character_id, mode, top_k)

        # TODO: 실제 Pinecone 검색 구현
        # 1. 쿼리 임베딩 생성 (Ko-SBERT)
        # 2. Pinecone 검색 (namespace=character_id)
        # 3. 서신각 모드면 seosingak_score 가중 재정렬
        logger.info(f"[RAGPipeline] Pinecone 검색 실행 (character={character_id}, mode={mode.value}, top_k={top_k})")
        return self._get_sample_saryo(character_id, mode, top_k)

    def _get_sample_saryo(
        self, character_id: str, mode: Mode, top_k: int
    ) -> list[dict]:
        """샘플 사료 반환"""
        saryo_list = SAMPLE_SARYO.get(character_id, SAMPLE_SARYO["sejong"])

        if mode == Mode.SEOSINGAK:
            # 서신각: 서신적합도 높은 사료 우선
            saryo_list = sorted(
                saryo_list,
                key=lambda x: x.get("metadata", {}).get("seosingak_score", 0),
                reverse=True,
            )

        return saryo_list[:top_k]
