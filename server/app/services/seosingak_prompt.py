"""
SeosingakPromptAssembler — 서신각 프롬프트 조립기

🌙 밤의 정자에서 나누는 격식체 먹물 서신 프롬프트.
인물별 YAML 로드 + 사료 컨텍스트 + 어투 지시문 + 서신 구조 지시.
"""
import logging
from pathlib import Path
from uuid import UUID

import yaml

from app.services.tone_adapter import ToneAdapter, Mode

logger = logging.getLogger("geulbeot.seosingak_prompt")

# 프롬프트 YAML 디렉토리
PROMPTS_DIR = Path(__file__).parent.parent.parent / "prompts" / "seosingak"


class SeosingakPromptAssembler:
    """서신각 프롬프트 조립기"""

    def __init__(self):
        self._tone_adapter = ToneAdapter()
        self._prompt_cache: dict[str, dict] = {}

    def _load_prompt_yaml(self, character_id: str) -> dict:
        """인물별 프롬프트 YAML 로드 (캐싱)"""
        if character_id in self._prompt_cache:
            return self._prompt_cache[character_id]

        yaml_path = PROMPTS_DIR / f"{character_id}_seosingak.yaml"
        if not yaml_path.exists():
            logger.warning(f"프롬프트 파일 없음: {yaml_path} — 기본 프롬프트 사용")
            return self._get_default_prompt(character_id)

        with open(yaml_path, "r", encoding="utf-8") as f:
            prompt_data = yaml.safe_load(f)

        self._prompt_cache[character_id] = prompt_data
        return prompt_data

    def assemble(
        self,
        character_id: str,
        user_message: str,
        saryo_contexts: list[dict],
    ) -> dict:
        """
        서신각 프롬프트 조립.

        서신각 특성:
        - 격식체 서신 문체
        - 사료를 명시적으로 인용
        - 본문만 생성 (인사·맺음은 LetterComposer가 처리)

        Returns:
            {"system": str, "messages": list}
        """
        prompt_data = self._load_prompt_yaml(character_id)
        tone_instruction = self._tone_adapter.get_tone_instruction(character_id, Mode.SEOSINGAK)

        # 서신적합도 높은 사료 우선
        saryo_text = self._format_saryo(saryo_contexts)

        # 시스템 프롬프트 조립
        system_prompt = f"""{prompt_data.get('system_prompt', '')}

{tone_instruction}

[서신 본문 작성 규칙]
- 인사와 맺음은 작성하지 마세요 (별도로 구성됩니다)
- 서신 본문(사료 근거 주요 답변)만 작성하세요
- 3-5문장으로 깊이 있게 사유하여 답하세요
- 사료 출처를 명시적으로 언급하세요

[참조할 사료]
{saryo_text}
"""

        return {
            "system": system_prompt,
            "messages": [
                {"role": "user", "content": f"(기별 내용) {user_message}"}
            ],
        }

    def _format_saryo(self, saryo_contexts: list[dict]) -> str:
        """사료 컨텍스트를 프롬프트 문자열로 변환"""
        if not saryo_contexts:
            return "(검색된 사료 없음)"

        parts = []
        for i, saryo in enumerate(saryo_contexts, 1):
            seosingak_score = saryo.get("metadata", {}).get("seosingak_score", 0)
            parts.append(
                f"[사료 {i}] ({saryo.get('source', '출처 미상')}) "
                f"[서신적합도: {seosingak_score}/5]\n"
                f"{saryo.get('text', '')}"
            )
        return "\n\n".join(parts)

    def _get_default_prompt(self, character_id: str) -> dict:
        """기본 프롬프트 (YAML 없을 때)"""
        return {
            "character_id": character_id,
            "mode": "seosingak",
            "system_prompt": (
                f"당신은 조선 시대의 역사적 인물 '{character_id}'입니다.\n"
                "지금은 서신각(書信閣), 어두운 밤 등불 아래 정자에서 먹물 서신을 쓰는 시간입니다.\n"
                "격식체 서신 문체로 답하세요.\n"
                "반드시 아래 제공된 사료에 근거하여 답변하세요.\n"
                "사료에서 찾을 수 없는 질문에는 '이에 대한 기록이 남아 있지 않사옵니다'라고 답하세요."
            ),
        }
