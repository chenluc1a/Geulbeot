"""
담소당 (談笑堂) — 실시간 글담 REST 엔드포인트
☀️ 낮의 대청마루에서 나누는 즉석 대화
"""
from uuid import uuid4

from fastapi import APIRouter

from app.models.schemas import PildamRequest, PildamResponse, SaryoSource
from app.services.persona_engine import PersonaEngine
from app.services.rag_pipeline import RAGPipeline
from app.services.damsodang_prompt import DamsodangPromptAssembler
from app.services.tone_adapter import ToneAdapter, Mode
from app.services.source_tracker import SourceTracker
from app.services.hallucination_filter import HallucinationFilter

router = APIRouter()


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
    raw_response = await engine.generate(
        prompt, stream=False,
        character_id=req.character_id,
        mode="damsodang",
    )

    # 4. 어투 검증
    adapter = ToneAdapter()
    response_text = adapter.verify_and_adjust(raw_response, Mode.DAMSODANG)

    # 5. 환각 필터
    hf = HallucinationFilter()
    response_text = await hf.filter(response_text, saryo_results, mode="damsodang")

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
