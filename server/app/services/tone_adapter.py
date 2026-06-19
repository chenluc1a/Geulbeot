"""
ToneAdapter — 모드별 어투 변환 엔진

동일 인물이 대화 모드에 따라 어투, 문체, 사유 깊이를 자동 전환한다.
- 담소당: 자연체 구어 ("~하였소", "~이오")
- 서신각: 격식체 서신 ("~하였사옵니다", "~하옵기를")

[연구 노트] 이 모듈은 석사 논문 RQ2(ToneAdapter 효과 평가)의 핵심 실험 대상.
모든 변환 로직 변경 시 docs/devlog.html에 의사결정 근거를 기록할 것.
"""
import re
import logging
from enum import Enum

logger = logging.getLogger("geulbeot.tone")


class Mode(str, Enum):
    DAMSODANG = "damsodang"
    SEOSINGAK = "seosingak"


# ── 어투 변환 규칙 ──

TONE_RULES = {
    Mode.DAMSODANG: {
        "endings": ["~하였소", "~이오", "~하시오", "~하겠소", "~하오"],
        "honorific": "그대",
        "sentence_length": "짧고 대화적 (1-3문장)",
        "emotion_style": "직접적 (허허, 아, 그러하오)",
        "saryo_style": "자연스럽게 대화에 녹여서 인용",
        "example": "허허, 그 마음을 어찌 모르겠소. 내가 한글을 만들겠다 하였을 때도...",
    },
    Mode.SEOSINGAK: {
        "endings": ["~하였사옵니다", "~하옵기를", "~올리옵니다", "~하였소이다", "~바라옵니다"],
        "honorific": "존공",
        "sentence_length": "길고 사유적 (3-5문장)",
        "emotion_style": "우회적 (깊이 사유하건대, 진중에서 밤새...)",
        "saryo_style": "명시적으로 출처를 언급하며 인용",
        "example": "그대의 기별을 받고 밤새 사유하였사옵니다. 세종실록에 기록되기를...",
    },
}

# ── 현대어 금지 패턴 ──
MODERN_ENDINGS = [
    r"입니다[.]?$",
    r"습니다[.]?$",
    r"해요[.]?$",
    r"에요[.]?$",
    r"합니다[.]?$",
    r"됩니다[.]?$",
    r"인데요[.]?$",
    r"거든요[.]?$",
    r"잖아요[.]?$",
]


class ToneAdapter:
    """모드별 어투 변환기"""

    def get_tone_instruction(self, character_id: str, mode: Mode) -> str:
        """프롬프트에 삽입할 어투 지시문 생성"""
        rules = TONE_RULES[mode]
        mode_name = "담소당 (실시간 글담)" if mode == Mode.DAMSODANG else "서신각 (먹물 서신)"

        return f"""
[어투 규칙 — {mode_name}]
- 종결어미: {', '.join(rules['endings'])}
- 호칭: {rules['honorific']}
- 문장 길이: {rules['sentence_length']}
- 감정 표현: {rules['emotion_style']}
- 사료 인용 방식: {rules['saryo_style']}
- 예시: "{rules['example']}"

절대 현대어 종결어미(~입니다, ~해요, ~합니다)를 사용하지 마세요.
"""

    def verify_and_adjust(self, response: str, mode: Mode) -> str:
        """
        생성된 응답이 올바른 어투인지 검증하고, 위반 시 경고 로깅.

        [연구 노트] 이 메서드의 검증 정확도가 RQ2-a의 핵심 지표.
        검증 로그를 반드시 남길 것.
        """
        violations = []

        # 현대어 종결어미 탐지
        for sentence in response.split("."):
            sentence = sentence.strip()
            if not sentence:
                continue
            for pattern in MODERN_ENDINGS:
                if re.search(pattern, sentence):
                    violations.append(sentence[-20:])

        if violations:
            logger.warning(
                f"[ToneAdapter] {mode.value} 어투 위반 감지: {len(violations)}건 — "
                f"샘플: {violations[:3]}"
            )

        # TODO: Phase 2에서 위반 시 LLM 재생성 또는 후처리 로직 추가
        return response
