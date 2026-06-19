"""
글벗 SQLAlchemy ORM 모델

PRD §10 DB 스키마에 따라 정의.
담소당과 서신각은 반드시 별도 테이블 (claude.md 안티패턴 참조).
"""
import uuid
from datetime import datetime

from sqlalchemy import (
    Column, String, Text, Integer, Float, Boolean,
    DateTime, ForeignKey, CheckConstraint, Index,
    func,
)
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import DeclarativeBase, relationship


class Base(DeclarativeBase):
    pass


class User(Base):
    """사용자"""
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    firebase_uid = Column(String(128), unique=True, nullable=False)
    display_name = Column(String(100))
    settings_json = Column(JSONB, default=dict)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class Character(Base):
    """인물 (페르소나)"""
    __tablename__ = "characters"

    id = Column(String(50), primary_key=True)  # 'sejong', 'yi_sun_sin'
    name = Column(String(100), nullable=False)
    era = Column(String(100))
    description = Column(Text)
    portrait_url = Column(Text)
    color_hex = Column(String(7))              # '#2D5016'
    hanja = Column(String(1))                  # '世'
    saryo_count = Column(Integer, default=0)
    damsodang_tone_summary = Column(Text)
    seosingak_tone_summary = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class DamsodangMessage(Base):
    """담소당 메시지 (실시간 글담)"""
    __tablename__ = "damsodang_messages"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    character_id = Column(String(50), ForeignKey("characters.id"), nullable=False)
    session_id = Column(UUID(as_uuid=True), nullable=False)
    role = Column(String(10), nullable=False)  # 'user' | 'assistant'
    content = Column(Text, nullable=False)
    saryo_sources_json = Column(JSONB, default=list)
    token_count = Column(Integer)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        CheckConstraint("role IN ('user', 'assistant')", name="ck_damsodang_role"),
        Index("idx_damsodang_session", "session_id", "created_at"),
        Index("idx_damsodang_user", "user_id", created_at.desc()),
    )


class SeosingakLetter(Base):
    """서신각 서신 (비동기 먹물 서신)"""
    __tablename__ = "seosingak_letters"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    character_id = Column(String(50), ForeignKey("characters.id"), nullable=False)
    direction = Column(String(10), nullable=False)   # 'sent' | 'received'
    status = Column(String(20), nullable=False, default="draft")
    content = Column(Text, nullable=False)
    saryo_sources_json = Column(JSONB, default=list)
    letter_structure_json = Column(JSONB)             # {greeting, body, closing, signature, spacetime}
    composed_at = Column(DateTime(timezone=True), server_default=func.now())
    delivered_at = Column(DateTime(timezone=True))
    opened_at = Column(DateTime(timezone=True))
    reply_to_id = Column(UUID(as_uuid=True), ForeignKey("seosingak_letters.id"))

    __table_args__ = (
        CheckConstraint("direction IN ('sent', 'received')", name="ck_letter_direction"),
        CheckConstraint(
            "status IN ('draft', 'sent', 'queued', 'generating', 'sealed', 'opened', 'replied')",
            name="ck_letter_status"
        ),
        Index("idx_seosingak_user", "user_id", composed_at.desc()),
    )


class InyeonMatch(Base):
    """인연의 뜰 매칭 히스토리"""
    __tablename__ = "inyeon_matches"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    worry_text = Column(Text, nullable=False)
    matched_character_id = Column(String(50), ForeignKey("characters.id"), nullable=False)
    match_score = Column(Float)
    match_reason_json = Column(JSONB)
    selected_mode = Column(String(20))  # 'damsodang' | 'seosingak'
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class SayurokEntry(Base):
    """사유록 (대화 기록 북마크·메모)"""
    __tablename__ = "sayurok_entries"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    source_type = Column(String(20), nullable=False)  # 'damsodang' | 'seosingak' | 'sayu_card'
    source_id = Column(UUID(as_uuid=True))
    content = Column(Text)
    memo = Column(Text)
    tags_json = Column(JSONB, default=list)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        CheckConstraint(
            "source_type IN ('damsodang', 'seosingak', 'sayu_card')",
            name="ck_sayurok_source_type"
        ),
        Index("idx_sayurok_user", "user_id", created_at.desc()),
    )
