"""
인증 API — stub (향후 Firebase Auth 연동)
"""
from fastapi import APIRouter

router = APIRouter()


@router.post("/login")
async def login():
    """Firebase Auth 토큰 검증 (stub)"""
    return {
        "message": "인증 기능은 향후 Firebase Auth 연동 예정입니다.",
        "status": "stub",
    }


@router.get("/me")
async def get_me():
    """현재 사용자 정보 조회 (stub)"""
    return {
        "id": "00000000-0000-0000-0000-000000000001",
        "display_name": "테스트 사용자",
        "message": "인증 기능은 향후 Firebase Auth 연동 예정입니다.",
    }
