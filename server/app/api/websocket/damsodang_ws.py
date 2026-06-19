"""
담소당 WebSocket — 실시간 필담 토큰 스트리밍
☀️ 붓이 글자를 써 내려가는 속도감

WS /ws/damsodang/stream
"""
import asyncio
import json
import logging
from uuid import uuid4

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.services.persona_engine import PersonaEngine
from app.services.rag_pipeline import RAGPipeline
from app.services.damsodang_prompt import DamsodangPromptAssembler
from app.services.tone_adapter import Mode

logger = logging.getLogger("geulbeot.damsodang_ws")

router = APIRouter()


@router.websocket("/ws/damsodang/stream")
async def damsodang_stream(websocket: WebSocket):
    """
    담소당 실시간 필담 WebSocket 스트리밍.

    클라이언트 → 서버: {"character_id": "sejong", "content": "..."}
    서버 → 클라이언트:
      - {"type": "token", "data": "허"}  (토큰 단위)
      - {"type": "sources", "data": [...]}  (사료 출처)
      - {"type": "done", "session_id": "..."}  (완료)
      - {"type": "error", "message": "..."}  (에러)
    """
    await websocket.accept()
    session_id = str(uuid4())
    logger.info(f"[담소당 WS] 연결 — session={session_id}")

    try:
        while True:
            # 클라이언트 메시지 수신
            raw_data = await websocket.receive_text()
            data = json.loads(raw_data)

            character_id = data.get("character_id", "sejong")
            content = data.get("content", "")

            if not content:
                await websocket.send_json({
                    "type": "error",
                    "message": "내용을 입력해주세요."
                })
                continue

            # 1. RAG 검색
            rag = RAGPipeline()
            saryo_results = await rag.retrieve(
                query=content,
                character_id=character_id,
                mode=Mode.DAMSODANG,
                top_k=5,
            )

            # 2. 프롬프트 조립
            assembler = DamsodangPromptAssembler()
            prompt = assembler.assemble(
                character_id=character_id,
                user_message=content,
                saryo_contexts=saryo_results,
            )

            # 3. 스트리밍 응답
            engine = PersonaEngine()
            full_response = ""

            async for token in engine.generate_stream(prompt, character_id):
                full_response += token
                await websocket.send_json({
                    "type": "token",
                    "data": token,
                })
                # 붓 쓰기 속도감을 위한 미세 딜레이
                await asyncio.sleep(0.03)

            # 4. 사료 출처 전송
            sources = [
                {
                    "saryo_id": s.get("saryo_id", ""),
                    "text": s.get("text", "")[:200],
                    "source": s.get("source", ""),
                    "relevance_score": s.get("relevance_score", 0),
                }
                for s in saryo_results[:3]
            ]

            await websocket.send_json({
                "type": "sources",
                "data": sources,
            })

            # 5. 완료 신호
            await websocket.send_json({
                "type": "done",
                "session_id": session_id,
                "token_count": len(full_response),
            })

    except WebSocketDisconnect:
        logger.info(f"[담소당 WS] 연결 종료 — session={session_id}")
    except Exception as e:
        logger.error(f"[담소당 WS] 에러: {e}")
        try:
            await websocket.send_json({
                "type": "error",
                "message": f"오류가 발생하였소: {str(e)}",
            })
        except Exception:
            pass
