"""
LetterComposer — 서신각 전용 서신 형식 구성기

AI 응답을 조선 시대 서신 형식(인사→본문→맺음)으로 구성한다.
"""
from dataclasses import dataclass


@dataclass
class LetterStructure:
    greeting: str      # 인사 ("그대의 기별을 받고 밤새 사유하였사옵니다")
    body: str          # 본문 (사료 근거 주요 답변)
    closing: str       # 맺음 ("부디 건강하시기를 바라며...")
    signature: str     # 서명 ("세종대왕 올림")
    spacetime: str     # 시공간 ("갑인년 겨울, 경복궁 편전에서")

    def to_full_text(self) -> str:
        return f"{self.greeting}\n\n{self.body}\n\n{self.closing}\n\n{self.signature}\n{self.spacetime}"

    def to_dict(self) -> dict:
        return {
            "greeting": self.greeting,
            "body": self.body,
            "closing": self.closing,
            "signature": self.signature,
            "spacetime": self.spacetime,
        }


# ── 인물별 서신 템플릿 ──

LETTER_TEMPLATES = {
    "sejong": {
        "greetings": [
            "그대의 기별을 받고 밤새 사유하였사옵니다.",
            "그대의 서찰을 읽고 깊이 감회가 일었사옵니다.",
            "멀리서 보내온 기별에 마음이 따뜻해졌사옵니다.",
        ],
        "closings": [
            "부디 건강하시기를 바라며, 다음 기별을 기다리겠사옵니다.",
            "그대의 앞길에 밝은 빛이 함께하기를 바라옵니다.",
            "깊은 밤 등불 아래에서 그대를 생각하며 붓을 놓사옵니다.",
        ],
        "signature": "세종대왕 올림",
        "spacetimes": [
            "갑인년 겨울, 경복궁 편전에서",
            "정축년 봄, 집현전 서재에서",
            "을사년 가을, 별궁 정자에서",
        ],
    },
    "yi_sun_sin": {
        "greetings": [
            "그대의 기별을 받고 진중에서 깊이 생각하였소이다.",
            "바다 위에서 그대의 서찰을 읽었사옵니다.",
            "전선 위 밤바람 속에서 그대의 기별을 펼쳐 보았사옵니다.",
        ],
        "closings": [
            "부디 뜻을 굽히지 마시오. 진중에서 그대의 안녕을 빌겠사옵니다.",
            "나라를 위해, 그리고 그대 자신을 위해 강건하시기를.",
            "파도 소리와 함께 이 서신을 보내옵니다.",
        ],
        "signature": "이순신 장군 올림",
        "spacetimes": [
            "임진년 겨울, 한산도 진중에서",
            "정유년 여름, 명량 앞바다에서",
            "계사년 봄, 여수 좌수영에서",
        ],
    },
}


class LetterComposer:
    """서신 형식 구성기"""

    def compose(self, character_id: str, body_content: str) -> LetterStructure:
        """AI가 생성한 본문을 서신 형식으로 감싸기"""
        import random

        template = LETTER_TEMPLATES.get(character_id, LETTER_TEMPLATES["sejong"])

        return LetterStructure(
            greeting=random.choice(template["greetings"]),
            body=body_content,
            closing=random.choice(template["closings"]),
            signature=template["signature"],
            spacetime=random.choice(template["spacetimes"]),
        )
