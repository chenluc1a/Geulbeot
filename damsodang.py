"""
담소당 (談笑堂) — 실시간 글담 REST 엔드포인트
☀️ 낮의 대청마루에서 나누는 즉석 대화
"""
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.services.persona_engine import PersonaEngine
from app.services.rag_pipeline import RAGPipeline
from app.services.damsodang_prompt import DamsodangPromptAssembler
from app.services.tone_adapter import ToneAdapter, Mode
from app.services.source_tracker import SourceTracker
from app.services.hallucination_filter import HallucinationFilter

router = APIRouter()


# ── Schemas ──

class PildamRequest(BaseModel):
    """담소당 필담 메시지 요청"""
    character_id: str = Field(..., example="sejong")
    session_id: UUID | None = None
    content: str = Field(..., min_length=1, max_length=1000, example="새로운 도전을 하고 싶은데 반대가 심합니다")


class SaryoSource(BaseModel):
    """사료 출처"""
    saryo_id: str
    text: str
    source: str           # "세종실록 25년 12월"
    relevance_score: float


class PildamResponse(BaseModel):
    """담소당 필담 응답"""
    session_id: UUID
    content: str
    saryo_sources: list[SaryoSource]
    character_id: str
    token_count: int


# ── Endpoints ──

@router.post("/message", response_model=PildamResponse)
async def send_pildam(req: PildamRequest):
    """
    담소당 단일 메시지 전송 → AI 글담 응답

    담소당 모드 특성:
    - 자연체 어투 ("~하였소", "~이오")
    - Top-5 광범위 사료 검색 (빠른 응답 우선)
    - 실시간 토큰 스트리밍은 WebSocket 엔드포인트 사용
    """
    session_id = req.session_id or uuid4()

    # 1. RAG 검색 (담소당: Top-5, 빠른 응답 우선)
    rag = RAGPipeline()
    saryo_results = await rag.retrieve(
        query=req.content,
        character_id=req.character_id,
        mode=Mode.DAMSODANG,
        top_k=5,
    )

    # 2. 담소당 프롬프트 조립
    assembler = DamsodangPromptAssembler()
    prompt = assembler.assemble(
        character_id=req.character_id,
        user_message=req.content,
        saryo_contexts=saryo_results,
        session_id=session_id,
    )

    # 3. LLM 호출 (담소당: 비스트리밍 단일 응답)
    engine = PersonaEngine()
    raw_response = await engine.generate(prompt, stream=False)

    # 4. 어투 검증
    adapter = ToneAdapter()
    response_text = adapter.verify_and_adjust(raw_response, Mode.DAMSODANG)

    # 5. 환각 필터
    hf = HallucinationFilter()
    response_text = await hf.filter(response_text, saryo_results)

    # 6. 사료 출처 추적
    tracker = SourceTracker()
    sources = tracker.extract_sources(response_text, saryo_results)

    # 7. DB 저장 (user + assistant 메시지)
    # TODO: damsodang_messages 테이블에 저장

    return PildamResponse(
        session_id=session_id,
        content=response_text,
        saryo_sources=[SaryoSource(**s) for s in sources],
        character_id=req.character_id,
        token_count=len(response_text),
    )
