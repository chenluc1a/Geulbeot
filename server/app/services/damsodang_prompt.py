"""
DamsodangPromptAssembler — 담소당 프롬프트 조립기

☀️ 낮의 대청마루에서 나누는 자연체 글담 프롬프트.
인물별 YAML 로드 + 사료 컨텍스트 + 어투 지시문을 조립.
"""
import os
import logging
from pathlib import Path
from uuid import UUID

import yaml

from app.services.tone_adapter import ToneAdapter, Mode

logger = logging.getLogger("geulbeot.damsodang_prompt")

# 프롬프트 YAML 디렉토리
PROMPTS_DIR = Path(__file__).parent.parent.parent / "prompts" / "damsodang"


class DamsodangPromptAssembler:
    """담소당 프롬프트 조립기"""

    def __init__(self):
        self._tone_adapter = ToneAdapter()
        self._prompt_cache: dict[str, dict] = {}

    def _load_prompt_yaml(self, character_id: str) -> dict:
        """인물별 프롬프트 YAML 로드 (캐싱)"""
        if character_id in self._prompt_cache:
            return self._prompt_cache[character_id]

        yaml_path = PROMPTS_DIR / f"{character_id}_damsodang.yaml"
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
        session_id: UUID | None = None,
    ) -> dict:
        """
        담소당 프롬프트 조립.

        Returns:
            {"system": str, "messages": list}
        """
        prompt_data = self._load_prompt_yaml(character_id)
        tone_instruction = self._tone_adapter.get_tone_instruction(character_id, Mode.DAMSODANG)

        # 사료 컨텍스트 문자열 조립
        saryo_text = self._format_saryo(saryo_contexts)

        # 시스템 프롬프트 조립
        system_prompt = f"""{prompt_data.get('system_prompt', '')}

{tone_instruction}

[참조할 사료]
{saryo_text}
"""

        return {
            "system": system_prompt,
            "messages": [
                {"role": "user", "content": user_message}
            ],
        }

    def _format_saryo(self, saryo_contexts: list[dict]) -> str:
        """사료 컨텍스트를 프롬프트 문자열로 변환"""
        if not saryo_contexts:
            return "(검색된 사료 없음)"

        parts = []
        for i, saryo in enumerate(saryo_contexts, 1):
            parts.append(
                f"[사료 {i}] ({saryo.get('source', '출처 미상')})\n"
                f"{saryo.get('text', '')}"
            )
        return "\n\n".join(parts)

    def _get_default_prompt(self, character_id: str) -> dict:
        """기본 프롬프트 (YAML 없을 때)"""
        return {
            "character_id": character_id,
            "mode": "damsodang",
            "system_prompt": (
                f"당신은 조선 시대의 역사적 인물 '{character_id}'입니다.\n"
                "지금은 담소당(談笑堂), 밝은 낮의 대청마루에서 벗과 편안하게 글담을 나누는 시간입니다.\n"
                "반드시 아래 제공된 사료에 근거하여 답변하세요.\n"
                "사료에서 찾을 수 없는 질문에는 '이에 대해서는 기록에 남아 있지 않소'라고 답하세요."
            ),
        }
