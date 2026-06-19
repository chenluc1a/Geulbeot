-- ══════════════════════════════════════════
-- 글벗 DB 초기화 스크립트
-- ══════════════════════════════════════════

-- 사용자
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    firebase_uid VARCHAR(128) UNIQUE NOT NULL,
    display_name VARCHAR(100),
    settings_json JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 인물
CREATE TABLE IF NOT EXISTS characters (
    id VARCHAR(50) PRIMARY KEY,            -- 'sejong', 'yi_sun_sin', etc.
    name VARCHAR(100) NOT NULL,
    era VARCHAR(100),
    description TEXT,
    portrait_url TEXT,
    color_hex VARCHAR(7),                  -- '#2D5016'
    hanja CHAR(1),                         -- '世'
    saryo_count INTEGER DEFAULT 0,
    damsodang_tone_summary TEXT,           -- 담소당 어투 요약
    seosingak_tone_summary TEXT,           -- 서신각 어투 요약
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 담소당 메시지 (실시간 글담)
CREATE TABLE IF NOT EXISTS damsodang_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    character_id VARCHAR(50) NOT NULL REFERENCES characters(id),
    session_id UUID NOT NULL,
    role VARCHAR(10) NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    saryo_sources_json JSONB DEFAULT '[]',  -- [{saryo_id, text, source, score}]
    token_count INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_damsodang_session ON damsodang_messages(session_id, created_at);
CREATE INDEX idx_damsodang_user ON damsodang_messages(user_id, created_at DESC);

-- 서신각 서신 (비동기 먹물 서신)
CREATE TABLE IF NOT EXISTS seosingak_letters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    character_id VARCHAR(50) NOT NULL REFERENCES characters(id),
    direction VARCHAR(10) NOT NULL CHECK (direction IN ('sent', 'received')),
    status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'sent', 'queued', 'generating', 'sealed', 'opened', 'replied')),
    content TEXT NOT NULL,
    saryo_sources_json JSONB DEFAULT '[]',
    letter_structure_json JSONB,            -- {greeting, body, closing, signature, spacetime}
    composed_at TIMESTAMPTZ DEFAULT NOW(),
    delivered_at TIMESTAMPTZ,
    opened_at TIMESTAMPTZ,
    reply_to_id UUID REFERENCES seosingak_letters(id)
);

CREATE INDEX idx_seosingak_user ON seosingak_letters(user_id, composed_at DESC);
CREATE INDEX idx_seosingak_status ON seosingak_letters(status) WHERE status IN ('queued', 'generating', 'sealed');

-- 인연의 뜰 매칭 히스토리
CREATE TABLE IF NOT EXISTS inyeon_matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    worry_text TEXT NOT NULL,
    matched_character_id VARCHAR(50) NOT NULL REFERENCES characters(id),
    match_score REAL,
    match_reason_json JSONB,               -- {saryo_id, text, relevance}
    selected_mode VARCHAR(20),             -- 'damsodang' | 'seosingak'
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 사유록 (대화 기록 북마크·메모)
CREATE TABLE IF NOT EXISTS sayurok_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    source_type VARCHAR(20) NOT NULL CHECK (source_type IN ('damsodang', 'seosingak', 'sayu_card')),
    source_id UUID,                        -- damsodang_messages.id 또는 seosingak_letters.id
    content TEXT,                          -- 오늘의 사유 카드 내용 등
    memo TEXT,
    tags_json JSONB DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_sayurok_user ON sayurok_entries(user_id, created_at DESC);

-- ── 초기 인물 데이터 ──
INSERT INTO characters (id, name, era, description, portrait_url, color_hex, hanja, damsodang_tone_summary, seosingak_tone_summary) VALUES
('sejong', '세종대왕', '1397–1450', '백성을 위한 문자를 만든 성군', NULL, '#2D5016', '世',
 '허허, ~하였소, ~이오 (자연체, 따뜻한 스승)',
 '~하였사옵니다, ~하옵기를 (격식체, 깊은 사유)'),
('yi_sun_sin', '이순신', '1545–1598', '23전 23승의 불패 장군', NULL, '#1A3A5C', '李',
 '~하시오, ~하였소 (자연체, 단호한 장수)',
 '~하였소이다, ~하옵니다 (격식체, 비장한 서신)')
ON CONFLICT (id) DO NOTHING;
