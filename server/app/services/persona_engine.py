"""
PersonaEngine — LLM Gateway (Claude API 호출)

담소당: stream=True (실시간 토큰 스트리밍)
서신각: stream=False (배치 생성)

API 키가 없을 때는 mock 응답을 반환하여 서버가 정상 기동됨.
"""
import logging
from app.config import settings

logger = logging.getLogger("geulbeot.persona")

# ── Mock 응답 (API 키 없을 때 사용) ──

MOCK_RESPONSES = {
    "sejong": {
        "damsodang": (
            "허허, 그 마음을 어찌 모르겠소. 나 또한 훈민정음을 창제하고자 하였을 때, "
            "집현전의 학사들이 극구 반대하였소. 최만리가 상소를 올려 '중국의 글자를 버리고 "
            "새 문자를 만들다니 옳지 않사옵니다'라 하였소. 하나 내가 뜻을 굽히지 않은 것은, "
            "백성이 글을 몰라 제 뜻을 펼치지 못하는 것이 참으로 가슴 아팠기 때문이오. "
            "그대도 옳다 믿는 바가 있다면, 반대에 흔들리지 마시오."
        ),
        "seosingak": (
            "나 또한 훈민정음을 창제하고자 결심하였을 때, 조정의 반대가 극심하였사옵니다. "
            "집현전 부제학 최만리를 비롯한 신하들이 상소를 올려 '언문 창제는 사대의 도리에 "
            "어긋나옵니다'라 아뢰었사옵니다.\n\n"
            "그러하오나 깊이 사유하건대, 백성이 제 뜻을 글로 펼치지 못하는 것이야말로 "
            "위정자로서 가장 부끄러운 일이었사옵니다. 세종실록에 기록되기를, "
            "'나랏말싸미 듕귁에 달아 문자와로 서로 사맛디 아니할씨'라 하였으니, "
            "이것이 바로 내가 반대를 무릅쓴 까닭이옵니다.\n\n"
            "그대의 도전에도 반드시 의미가 있을 것이오니, 뜻을 굽히지 마옵소서."
        ),
    },
    "yi_sun_sin": {
        "damsodang": (
            "옳다고 믿는 바를 행하시오. 나 또한 조정에서 모함을 당하고, "
            "군사를 빼앗기고, 옥에 갇히기까지 하였소. 하나 바다를 지켜야 한다는 "
            "신념은 결코 꺾이지 않았소. 난중일기에 적었듯이, "
            "'죽고자 하면 살 것이요, 살고자 하면 죽을 것이다.' "
            "그대의 도전 또한 마찬가지이오."
        ),
        "seosingak": (
            "진중에서 그대의 기별을 읽고 깊이 생각하였소이다. "
            "나 또한 임진년 전란 중에 수많은 반대와 모함에 부딪혔사옵니다.\n\n"
            "난중일기에 기록하였듯이, 정유년 구월 십육일에 이르기를 "
            "'맹세코 죽기를 각오하고 싸우면 반드시 살 것이요, "
            "살기를 꾀하면 반드시 죽을 것이다'라 하였사옵니다.\n\n"
            "두려움은 누구에게나 있사옵니다. 다만 그 두려움을 이기고 "
            "나아가는 것이 참된 용기이옵니다. 그대의 도전을 응원하옵니다."
        ),
    },
}


class PersonaEngine:
    """LLM Gateway — Claude API 호출 래퍼"""

    def __init__(self):
        self._api_key = settings.ANTHROPIC_API_KEY
        self._model = settings.LLM_MODEL
        self._max_tokens = settings.LLM_MAX_TOKENS
        self._client = None

    def _is_api_available(self) -> bool:
        """API 키가 설정되어 있는지 확인"""
        return bool(self._api_key and self._api_key.startswith("sk-ant-"))

    def _get_client(self):
        """Anthropic 클라이언트 생성 (lazy init)"""
        if self._client is None and self._is_api_available():
            try:
                import anthropic
                self._client = anthropic.AsyncAnthropic(api_key=self._api_key)
            except ImportError:
                logger.warning("anthropic 패키지가 설치되지 않았습니다")
        return self._client

    async def generate(
        self,
        prompt: dict,
        stream: bool = False,
        character_id: str = "sejong",
        mode: str = "damsodang",
    ) -> str:
        """
        LLM 호출.

        Args:
            prompt: {"system": str, "messages": list} 형태
            stream: True면 스트리밍 (담소당), False면 배치 (서신각)
            character_id: 인물 ID (mock 응답에 사용)
            mode: 'damsodang' | 'seosingak'

        Returns:
            AI 응답 텍스트
        """
        # API 키 없으면 mock 응답
        if not self._is_api_available():
            logger.info(f"[PersonaEngine] API 키 미설정 — mock 응답 반환 ({character_id}/{mode})")
            return self._get_mock_response(character_id, mode)

        client = self._get_client()
        if client is None:
            return self._get_mock_response(character_id, mode)

        try:
            response = await client.messages.create(
                model=self._model,
                max_tokens=self._max_tokens,
                system=prompt.get("system", ""),
                messages=prompt.get("messages", []),
                stream=stream,
            )

            if stream:
                # 스트리밍은 async generator로 반환 (WebSocket에서 사용)
                return response
            else:
                return response.content[0].text

        except Exception as e:
            logger.error(f"[PersonaEngine] LLM 호출 실패: {e}")
            return self._get_mock_response(character_id, mode)

    async def generate_stream(
        self,
        prompt: dict,
        character_id: str = "sejong",
    ):
        """
        담소당 스트리밍 전용 — 토큰 단위로 yield.

        API 키 없을 때는 mock 텍스트를 글자 단위로 yield.
        """
        if not self._is_api_available():
            mock_text = self._get_mock_response(character_id, "damsodang")
            for char in mock_text:
                yield char
            return

        client = self._get_client()
        if client is None:
            mock_text = self._get_mock_response(character_id, "damsodang")
            for char in mock_text:
                yield char
            return

        try:
            async with client.messages.stream(
                model=self._model,
                max_tokens=self._max_tokens,
                system=prompt.get("system", ""),
                messages=prompt.get("messages", []),
            ) as stream:
                async for text in stream.text_stream:
                    yield text
        except Exception as e:
            logger.error(f"[PersonaEngine] 스트리밍 실패: {e}")
            mock_text = self._get_mock_response(character_id, "damsodang")
            for char in mock_text:
                yield char

    def _get_mock_response(self, character_id: str, mode: str) -> str:
        """Mock 응답 반환"""
        char_responses = MOCK_RESPONSES.get(character_id, MOCK_RESPONSES["sejong"])
        return char_responses.get(mode, char_responses["damsodang"])
