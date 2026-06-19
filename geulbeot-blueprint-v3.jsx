import { useState } from "react";

// ═══════════════════════════════════════════════════
// 글벗 — 종합 프로젝트 설계서 v2
// 이중 모드 체계: 서신각(비동기) + 담소당(실시간)
// ═══════════════════════════════════════════════════

const TABS = [
  { id: "naming", label: "세계관 체계", hanja: "名" },
  { id: "overview", label: "프로젝트 개요", hanja: "槪" },
  { id: "architecture", label: "아키텍처", hanja: "構" },
  { id: "project", label: "프로젝트 구조", hanja: "樹" },
  { id: "screens", label: "UI 프로토타입", hanja: "畫" },
  { id: "roadmap", label: "로드맵 + 산출물", hanja: "路" },
  { id: "checklist", label: "실행 체크리스트", hanja: "✓" },
];

const C = {
  ink: "#1C1710", dark: "#2C2416", brown: "#6B4D30",
  gold: "#C9A84C", goldLight: "#D4AF37", tan: "#B8A88A",
  cream: "#F5F0E8", paper: "#FAF8F3", warmWhite: "#FFFDF5",
  border: "#D4C5A9", accent: "#8B4513",
  green: "#2D5016", blue: "#1a3a5c", plum: "#4a1942",
  seosingak: "#1a3a5c",   // 서신각 — 고요한 남색
  damsodang: "#6B3A2A",   // 담소당 — 따뜻한 적갈색
};

const Badge = ({ children, color = C.accent }) => (
  <span style={{ display: "inline-block", background: color, color: "#fff", padding: "3px 10px", borderRadius: "12px", fontSize: "11px", fontWeight: 600, letterSpacing: "0.3px", lineHeight: "16px" }}>{children}</span>
);
const SectionTitle = ({ children, sub }) => (
  <div style={{ marginBottom: "24px" }}>
    <h2 style={{ fontSize: "22px", fontWeight: 700, color: C.ink, margin: "0 0 6px" }}>{children}</h2>
    {sub && <p style={{ fontSize: "13px", color: C.tan, margin: 0, lineHeight: 1.6 }}>{sub}</p>}
  </div>
);
const Card = ({ children, style = {} }) => (
  <div style={{ background: C.paper, border: `1px solid ${C.border}`, borderRadius: "10px", padding: "24px", ...style }}>{children}</div>
);
const DarkCard = ({ children, style = {} }) => (
  <div style={{ background: `linear-gradient(135deg, ${C.dark}, #3d3020)`, borderRadius: "10px", padding: "24px", color: C.cream, ...style }}>{children}</div>
);

// ════════════════════════════════════════════
// 1. NAMING SYSTEM DATA
// ════════════════════════════════════════════
const namingSystem = {
  dimensions: [
    {
      dim: "장소 기반",
      icon: "🏛️",
      async: { name: "서신각 (書信閣)", desc: "높은 정자에서 사색하며 편지를 쓰는 공간. 고요함과 깊이." },
      sync: { name: "담소당 (談笑堂)", desc: "사람들이 모이는 안채. 담소를 나누는 따뜻한 공간." },
    },
    {
      dim: "행위 기반",
      icon: "✍️",
      async: { name: "기별 올리기", desc: "정중하게 소식을 전하는 행위. 보고와 안부의 격식." },
      sync: { name: "글담 나누기", desc: "글로 된 담소. 친근하고 자연스러운 대화." },
    },
    {
      dim: "도구 기반",
      icon: "🖌️",
      async: { name: "먹물 서신", desc: "먹을 갈아 정성껏 쓰는 편지. 느림의 미학." },
      sync: { name: "실시간 필담", desc: "붓으로 빠르게 주고받는 필담. 즉석의 생동감." },
    },
  ],
  appMap: [
    { area: "메인 브랜드", name: "글벗", desc: "글로 사귀는 벗 — 서비스 전체 정체성" },
    { area: "서비스 시작점 · 매칭", name: "인연의 뜰", desc: "고민이 꽃피고, 그 향기를 따라 글벗(인물)이 찾아오는 매칭의 공간. 서비스의 첫 관문." },
    { area: "비동기 편지 모드", name: "서신각", desc: "기다림의 미학 — 밤, 등불 아래 먹물 서신으로 기별을 올리는 고요한 공간" },
    { area: "실시간 대화 모드", name: "담소당", desc: "지혜의 숨결 — 낮, 대청마루에서 실시간 필담으로 글담을 나누는 따뜻한 공간" },
    { area: "온보딩 · 첫 만남", name: "인연의 문", desc: "시절인연 — 앱 최초 진입 시 인물 세계관을 소개하는 관문" },
    { area: "대화 기록 보관", name: "사유록", desc: "나눈 글담과 서신을 정리하는 개인 서재" },
    { area: "시대 교차 토론", name: "논단 (論壇)", desc: "두 인물이 주제를 놓고 토론하는 단상" },
    { area: "교육 B2B 모드", name: "강학당 (講學堂)", desc: "교사·학생이 함께 배우는 학당" },
  ],
  uxDiff: [
    { aspect: "진입 메타포", async: "어두운 밤, 등불을 켜고 정자에 올라 먹을 가는 애니메이션", sync: "밝은 낮, 대청마루에 앉아 찻잔을 내려놓고 붓을 드는 애니메이션" },
    { aspect: "입력 UI", async: "한지 질감의 편지지 + 정갈한 세로쓰기 옵션", sync: "현대적 말풍선 형태 + 전통적 테두리의 결합" },
    { aspect: "응답 로직", async: "최소 12시간 지연 · 새벽 푸시 알림과 함께 '기별' 도착", sync: "실시간 토큰 스트리밍 · 붓이 글자를 써 내려가는 속도감" },
    { aspect: "시각 효과", async: "먹물이 서서히 종이에 스며드는 정적 효과 · 밀랍 인장 파열음", sync: "붓 획의 강약이 느껴지는 타이핑 · 사료 토글 카드 출현" },
    { aspect: "사료 출처", async: "편지 하단 '참조 서찰' 첨부", sync: "대화 중간 '사료 보기' 토글 카드" },
    { aspect: "톤 & 어투", async: "격식체, 서신 문체 (\"~하였사옵니다\")", sync: "반말~존댓말 자연체 (\"~하였소\")" },
    { aspect: "리텐션 장치", async: "매일 새벽 서신 도착 푸시 알림", sync: "대화 후 '오늘의 사유' 카드 저장" },
    { aspect: "UI 분위기", async: "🌙 남색+금색, 고요함, 달빛·등불 테마", sync: "☀️ 적갈색+크림, 온기, 낮 대청마루 테마" },
    { aspect: "배경 사운드", async: "빗소리, 벌레 울음, 달빛 아래 정적", sync: "새소리, 바람, 대청마루의 따스함" },
  ],
};

// ════════════════════════════════════════════
// 2. ARCHITECTURE DATA
// ════════════════════════════════════════════
const archLayers = [
  {
    layer: "PRESENTATION", color: C.green, label: "Flutter Client",
    components: [
      { name: "InyeonTteulScreen", desc: "인연의 뜰 — 서비스 시작점. 고민 입력 → 꽃 피어남 → 글벗(인물) 매칭 애니메이션", mode: "공통" },
      { name: "InyeonTteulResultCard", desc: "매칭 결과 — 인물 소개 + 매칭 근거 사료 + 서신각/담소당 모드 선택", mode: "공통" },
      { name: "OnboardingFlow", desc: "'인연의 문' — 앱 최초 진입, 세계관 소개, 인연의 뜰로 안내", mode: "공통" },
      { name: "CharacterSelectScreen", desc: "인물 직접 선택 · 초상 · 사료 소개 (인연의 뜰 우회 경로)", mode: "공통" },
      { name: "DamsodangScreen", desc: "담소당 — 밝은 낮 대청마루, 실시간 필담, 붓 스트리밍 애니메이션", mode: "담소당" },
      { name: "DamsodangSaryoCard", desc: "대화 중 사료 출처 토글 카드 — 붓 획 강약 타이핑 효과", mode: "담소당" },
      { name: "SeosingakInboxScreen", desc: "서신각 수신함 — 어두운 밤 등불 테마, 봉인/미봉인 서신 목록", mode: "서신각" },
      { name: "SeosingakComposeScreen", desc: "서신각 기별 올리기 — 한지 질감 편지지, 세로쓰기, 먹물 스며듦 효과", mode: "서신각" },
      { name: "SeosingakReadScreen", desc: "서신각 서신 열람 — 밀랍 인장 파열음 + 먹물 스며듦 정적 효과", mode: "서신각" },
      { name: "NondanScreen", desc: "논단 시대 교차 토론 — 관전/참여 모드", mode: "Phase 2" },
      { name: "SayurokScreen", desc: "사유록 — 글담·서신 기록 보관, 인사이트 정리", mode: "공통" },
    ]
  },
  {
    layer: "STATE MGMT", color: "#5C6B3D", label: "Riverpod + GoRouter",
    components: [
      { name: "AuthProvider", desc: "Firebase Auth 인증 상태 관리", mode: "공통" },
      { name: "DamsodangChatProvider", desc: "실시간 글담 WebSocket 연결 · 메시지 스트림 관리", mode: "담소당" },
      { name: "SeosingakLetterProvider", desc: "서신 큐 · 발송/수신 상태 · 봉인 상태 관리", mode: "서신각" },
      { name: "CharacterProvider", desc: "인물 데이터 · 매칭 결과 캐시", mode: "공통" },
      { name: "ModeProvider", desc: "서신각↔담소당 모드 전환 · 테마 스위칭", mode: "공통" },
    ]
  },
  {
    layer: "API GATEWAY", color: C.accent, label: "FastAPI + WebSocket",
    components: [
      { name: "POST /inyeon/bloom", desc: "인연의 뜰 — 고민 텍스트 입력 → 꽃 피어남 → 최적 인물 매칭 결과 반환", mode: "공통" },
      { name: "GET /inyeon/history", desc: "인연의 뜰 — 과거 매칭 히스토리 조회", mode: "공통" },
      { name: "POST /damsodang/message", desc: "담소당 단일 메시지 전송 → AI 글담 응답", mode: "담소당" },
      { name: "WS /damsodang/stream", desc: "담소당 실시간 필담 토큰 스트리밍", mode: "담소당" },
      { name: "POST /seosingak/send", desc: "서신각 기별 올리기 → 먹물 서신 발송", mode: "서신각" },
      { name: "GET /seosingak/inbox", desc: "서신각 수신함 — 서신 목록, 미열람 건수", mode: "서신각" },
      { name: "POST /seosingak/open/{id}", desc: "봉인 개봉 기록 + 서신 본문 반환", mode: "서신각" },
      { name: "POST /nondan/start", desc: "논단 토론 세션 생성 · 주제 설정", mode: "Phase 2" },
      { name: "GET /character/{id}", desc: "인물 프로필 · 사료 메타데이터", mode: "공통" },
      { name: "Auth / RateLimit Middleware", desc: "JWT 검증 · 분당 요청 제한 · 로깅", mode: "공통" },
    ]
  },
  {
    layer: "AI PERSONA ENGINE", color: C.blue, label: "RAG Pipeline + LLM",
    components: [
      { name: "QueryAnalyzer", desc: "사용자 질문 의도 분석 · 키워드·감정 추출", mode: "공통" },
      { name: "SaryoRetriever", desc: "벡터 DB Top-K 검색 (원문+현대어 이중 인덱싱)", mode: "공통" },
      { name: "DamsodangPromptAssembler", desc: "담소당용 프롬프트 조립 — 반말~존댓말 자연체, 즉석 대화 톤", mode: "담소당" },
      { name: "SeosingakPromptAssembler", desc: "서신각용 프롬프트 조립 — 격식체 서신 문체, 깊은 사유 톤", mode: "서신각" },
      { name: "LLMGateway", desc: "Claude API 호출 · 스트리밍(담소당) / 배치(서신각) 분기", mode: "공통" },
      { name: "SourceTracker", desc: "답변 근거 사료 원문 위치 반환 — 담소당 카드 / 서신각 참조 서찰", mode: "공통" },
      { name: "HallucinationFilter", desc: "사료 미근거 발언 감지 · 차단 · 로깅", mode: "공통" },
      { name: "ToneAdapter", desc: "모드별 어투 변환 — 서신각(\"~하였사옵니다\") vs 담소당(\"~하였소\")", mode: "공통" },
      { name: "LetterComposer", desc: "서신각 전용 — AI 답신을 서신 형식(인사→본문→맺음)으로 구성", mode: "서신각" },
    ]
  },
  {
    layer: "DATA STORES", color: C.plum, label: "Persistence Layer",
    components: [
      { name: "Pinecone (Vector DB)", desc: "사료 임베딩 — 인물별 네임스페이스, 원문+현대어 이중 인덱싱", mode: "공통" },
      { name: "PostgreSQL", desc: "users, characters, damsodang_messages, seosingak_letters, sayurok_entries, nondan_sessions", mode: "공통" },
      { name: "Redis", desc: "담소당 세션 캐시 · 대화 컨텍스트 윈도우 · Rate Limit 카운터", mode: "공통" },
      { name: "AWS S3", desc: "정제 사료 JSON · 한지/먹지 텍스처 · 인물 초상 · Lottie 에셋", mode: "공통" },
      { name: "Firebase", desc: "Auth · FCM 푸시(서신각 도착 알림) · Analytics · Crashlytics", mode: "공통" },
    ]
  },
  {
    layer: "DATA PIPELINE", color: "#5c3a1a", label: "사료 수집·정제",
    components: [
      { name: "SaryoCrawler", desc: "조선왕조실록, 한국고전번역원, 난중일기 DB 크롤링", mode: "공통" },
      { name: "HanjaTranslator", desc: "한문/고어 → 현대 한국어 병렬 변환", mode: "공통" },
      { name: "SemanticChunker", desc: "의미 단위 분할 — 일기(일자별), 서신(통별), 실록(조항별)", mode: "공통" },
      { name: "EmbeddingEngine", desc: "Ko-SBERT + OpenAI text-embedding-3 듀얼 임베딩", mode: "공통" },
      { name: "MetadataTagger", desc: "인물·시대·주제·감정·서신적합도 자동 태깅", mode: "공통" },
      { name: "QualityValidator", desc: "임베딩 품질 검증 · 중복 제거 · 커버리지 리포트", mode: "공통" },
    ]
  },
];

// ════════════════════════════════════════════
// 3. PROJECT STRUCTURE
// ════════════════════════════════════════════
const projectTree = `글벗/
├── 📱 client/                              # Flutter 앱
│   ├── lib/
│   │   ├── main.dart
│   │   ├── app/
│   │   │   ├── router.dart                  # GoRouter 설정
│   │   │   ├── theme/
│   │   │   │   ├── geulbeot_theme.dart      # 공통 테마
│   │   │   │   ├── seosingak_theme.dart     # 서신각 테마 (남색+금색, 밤)
│   │   │   │   └── damsodang_theme.dart     # 담소당 테마 (적갈색+크림, 낮)
│   │   │   └── constants.dart
│   │   ├── features/
│   │   │   ├── inyeon_tteul/                # 인연의 뜰 (서비스 시작점)
│   │   │   │   ├── screens/
│   │   │   │   │   ├── inyeon_tteul_screen.dart    # 고민 입력 + 꽃 피어남
│   │   │   │   │   └── inyeon_result_screen.dart   # 매칭 결과 + 모드 선택
│   │   │   │   ├── widgets/
│   │   │   │   │   ├── worry_garden_input.dart     # 뜰 위에 고민 심기 입력
│   │   │   │   │   ├── bloom_animation.dart        # 꽃 피어남 매칭 애니메이션
│   │   │   │   │   ├── scent_trail.dart            # 향기 따라 인물 등장 효과
│   │   │   │   │   ├── character_reveal_card.dart  # 인물 등장 카드 (사료 근거)
│   │   │   │   │   └── mode_gate_selector.dart     # 서신각/담소당 관문 선택
│   │   │   │   ├── providers/inyeon_tteul_provider.dart
│   │   │   │   └── models/
│   │   │   ├── onboarding/                  # 인연의 문 (최초 진입)
│   │   │   │   ├── screens/inyeon_gate_screen.dart
│   │   │   │   ├── widgets/gate_open_animation.dart
│   │   │   │   └── providers/
│   │   │   ├── character_select/            # 인물 선택 + 모드 선택
│   │   │   │   ├── screens/character_select_screen.dart
│   │   │   │   ├── widgets/
│   │   │   │   │   ├── character_card.dart
│   │   │   │   │   ├── portrait_widget.dart
│   │   │   │   │   └── mode_selector.dart   # 서신각↔담소당 전환
│   │   │   │   └── providers/
│   │   │   ├── damsodang/                   # 담소당 (실시간 글담)
│   │   │   │   ├── screens/
│   │   │   │   │   └── damsodang_chat_screen.dart
│   │   │   │   ├── widgets/
│   │   │   │   │   ├── pildam_bubble.dart       # 필담 말풍선
│   │   │   │   │   ├── brush_typing_indicator.dart  # 붓 쓰기 인디케이터
│   │   │   │   │   ├── saryo_toggle_card.dart   # 사료 출처 토글 카드
│   │   │   │   │   └── today_sayu_card.dart     # 오늘의 사유 저장 카드
│   │   │   │   ├── providers/damsodang_provider.dart
│   │   │   │   └── models/
│   │   │   ├── seosingak/                   # 서신각 (비동기 먹물 서신)
│   │   │   │   ├── screens/
│   │   │   │   │   ├── seosingak_inbox_screen.dart
│   │   │   │   │   ├── seosingak_compose_screen.dart
│   │   │   │   │   └── seosingak_read_screen.dart
│   │   │   │   ├── widgets/
│   │   │   │   │   ├── sealed_envelope.dart     # 봉인 편지 봉투
│   │   │   │   │   ├── wax_seal_break.dart      # 먹지 봉인 개봉
│   │   │   │   │   ├── hanji_letterpad.dart     # 한지 편지지
│   │   │   │   │   ├── vertical_writing.dart    # 세로쓰기 위젯
│   │   │   │   │   └── chamjo_seochal.dart      # 참조 서찰 (사료 출처)
│   │   │   │   ├── providers/seosingak_provider.dart
│   │   │   │   └── models/
│   │   │   ├── nondan/                      # 논단 (시대 교차 토론)
│   │   │   │   ├── screens/nondan_screen.dart
│   │   │   │   └── widgets/
│   │   │   └── sayurok/                     # 사유록 (기록 보관)
│   │   │       ├── screens/sayurok_screen.dart
│   │   │       └── widgets/
│   │   ├── core/
│   │   │   ├── network/
│   │   │   │   ├── api_client.dart
│   │   │   │   └── websocket_client.dart    # 담소당 전용
│   │   │   ├── models/
│   │   │   │   ├── character.dart
│   │   │   │   ├── pildam_message.dart      # 담소당 메시지
│   │   │   │   ├── meokmul_letter.dart      # 서신각 먹물 서신
│   │   │   │   └── saryo_source.dart
│   │   │   └── services/
│   │   │       └── mode_service.dart        # 모드 전환 로직
│   │   └── shared/
│   │       ├── widgets/
│   │       │   ├── hanji_background.dart
│   │       │   ├── ink_text.dart
│   │       │   └── analog_button.dart
│   │       └── animations/
│   │           ├── page_turn.dart
│   │           ├── seal_break.dart
│   │           ├── brush_stroke.dart
│   │           └── ink_drip.dart
│   ├── assets/
│   │   ├── images/portraits/
│   │   ├── textures/
│   │   │   ├── hanji_light.png              # 담소당용 (낮)
│   │   │   ├── hanji_dark.png               # 서신각용 (밤)
│   │   │   └── meokji_seal.png
│   │   ├── fonts/                           # 붓글씨 폰트
│   │   ├── sounds/
│   │   │   ├── rain_night.mp3               # 서신각 배경음
│   │   │   ├── birds_day.mp3                # 담소당 배경음
│   │   │   └── seal_break.mp3
│   │   └── animations/                      # Lottie 파일
│   └── pubspec.yaml
│
├── 🖥️ server/                              # FastAPI 백엔드
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── api/v1/
│   │   │   ├── damsodang.py                 # 담소당 REST 엔드포인트
│   │   │   ├── seosingak.py                 # 서신각 REST 엔드포인트
│   │   │   ├── character.py
│   │   │   ├── inyeon.py                     # 인연의 뜰 매칭
│   │   │   ├── nondan.py                    # 논단 토론
│   │   │   └── auth.py
│   │   ├── api/websocket/
│   │   │   ├── damsodang_ws.py              # 실시간 필담 스트리밍
│   │   │   └── nondan_ws.py                 # 토론 동기화
│   │   ├── services/
│   │   │   ├── persona_engine.py            # 공통 AI 페르소나 핵심
│   │   │   ├── rag_pipeline.py              # RAG 검색·조립
│   │   │   ├── damsodang_prompt.py           # 담소당 프롬프트 조립
│   │   │   ├── seosingak_prompt.py           # 서신각 프롬프트 조립
│   │   │   ├── tone_adapter.py              # 모드별 어투 변환
│   │   │   ├── letter_composer.py           # 서신 형식 구성기
│   │   │   ├── letter_scheduler.py          # 서신 답장 스케줄러
│   │   │   ├── source_tracker.py
│   │   │   ├── hallucination_filter.py
│   │   │   └── character_matcher.py
│   │   ├── models/
│   │   │   ├── schemas.py
│   │   │   └── db_models.py
│   │   ├── db/
│   │   │   ├── postgresql.py
│   │   │   ├── redis_client.py
│   │   │   └── vector_store.py
│   │   └── middleware/
│   ├── prompts/
│   │   ├── damsodang/                       # 담소당 전용 프롬프트
│   │   │   ├── sejong_damsodang.yaml
│   │   │   ├── yi_sun_sin_damsodang.yaml
│   │   │   ├── heo_nanseolheon_damsodang.yaml
│   │   │   └── yu_gwan_sun_damsodang.yaml
│   │   └── seosingak/                      # 서신각 전용 프롬프트
│   │       ├── sejong_seosingak.yaml
│   │       ├── yi_sun_sin_seosingak.yaml
│   │       ├── heo_nanseolheon_seosingak.yaml
│   │       └── yu_gwan_sun_seosingak.yaml
│   ├── tests/
│   ├── requirements.txt
│   └── Dockerfile
│
├── 🔬 data-pipeline/                       # 사료 수집·정제
│   ├── crawlers/
│   ├── processors/
│   ├── validators/
│   └── data/
│
├── 🏗️ infra/
│   ├── docker-compose.yml
│   ├── terraform/
│   └── github-actions/
│
└── 📄 docs/
    ├── PRD.md
    ├── NAMING_SYSTEM.md                     # 세계관 네이밍 체계
    ├── API_SPEC.yaml
    ├── DB_SCHEMA.md
    ├── DAMSODANG_PROMPT_GUIDE.md
    ├── SEOSINGAK_PROMPT_GUIDE.md
    ├── SARYO_PIPELINE.md
    └── UI_DESIGN_SYSTEM.md`;

// ════════════════════════════════════════════
// 4. DOCUMENTS LIST
// ════════════════════════════════════════════
const docCategories = [
  {
    category: "기획 문서", icon: "📋",
    docs: [
      { name: "PRD (제품 요구사항 정의서)", file: "PRD.md", status: "필수", desc: "이중 모드(서신각/담소당) 체계 반영. 비전, 타겟, 기능 정의, KPI, 제약 조건" },
      { name: "세계관 네이밍 체계서", file: "NAMING_SYSTEM.md", status: "필수", desc: "장소/행위/도구 3차원 네이밍, 앱 내 공간 맵, 모드별 UX 차별화 기준" },
      { name: "유저 스토리 맵", file: "USER_STORIES.md", status: "필수", desc: "담소당 유저 여정, 서신각 유저 여정 분리. 에픽/스토리/태스크 분해" },
      { name: "정보 구조도 (IA)", file: "IA.md", status: "필수", desc: "모드 분기 포함 전체 화면 구조, 네비게이션, 서신각↔담소당 전환 플로우" },
      { name: "경쟁사 분석서", file: "COMPETITOR.md", status: "권장", desc: "역사 AI 챗봇, 비동기 AI 서비스 비교, 이중 모드의 차별화 포인트 분석" },
      { name: "사업 모델 캔버스", file: "BUSINESS_MODEL.md", status: "권장", desc: "프리미엄(서신각 무제한), B2B(강학당), 수익 구조" },
    ]
  },
  {
    category: "설계 문서", icon: "🏛️",
    docs: [
      { name: "시스템 아키텍처 설계서", file: "ARCHITECTURE.md", status: "필수", desc: "6-레이어 아키텍처, 담소당 WebSocket vs 서신각 REST+스케줄러 분기 구조" },
      { name: "API 명세서 (OpenAPI)", file: "API_SPEC.yaml", status: "필수", desc: "/damsodang/*, /seosingak/* 네임스페이스 분리. WebSocket 프로토콜 정의" },
      { name: "DB 스키마 설계서", file: "DB_SCHEMA.md", status: "필수", desc: "damsodang_messages, seosingak_letters 테이블 분리. 서신 상태 머신 정의" },
      { name: "담소당 프롬프트 가이드", file: "DAMSODANG_PROMPT.md", status: "필수", desc: "인물별 담소당 전용 시스템 프롬프트 — 자연체, 즉석 대화, 글담 톤" },
      { name: "서신각 프롬프트 가이드", file: "SEOSINGAK_PROMPT.md", status: "필수", desc: "인물별 서신각 전용 시스템 프롬프트 — 격식체, 서신 구조, 먹물 서신 톤" },
      { name: "RAG 파이프라인 설계서", file: "RAG_PIPELINE.md", status: "필수", desc: "모드별 검색 전략 차이, 서신각(깊은 사유)→Top-3 정밀, 담소당(빠른 응답)→Top-5 광범" },
      { name: "사료 파이프라인 명세서", file: "SARYO_PIPELINE.md", status: "필수", desc: "크롤링 대상, 정제 규칙, 청킹 전략, 서신적합도 태깅 추가" },
    ]
  },
  {
    category: "디자인 문서", icon: "🎨",
    docs: [
      { name: "UI 디자인 시스템", file: "DESIGN_SYSTEM.md", status: "필수", desc: "이중 테마 시스템: 서신각(남색 밤) + 담소당(적갈색 낮). 컴포넌트 라이브러리" },
      { name: "와이어프레임 (전체 화면)", file: "WIREFRAMES.fig", status: "필수", desc: "담소당 6화면 + 서신각 5화면 + 공통 4화면 = 총 15화면" },
      { name: "고해상도 목업", file: "HI_FI_MOCKUPS.fig", status: "필수", desc: "두 모드의 분위기 차이를 확정하는 비주얼 가이드" },
      { name: "인터랙션 프로토타입", file: "PROTOTYPE.fig", status: "필수", desc: "모드 전환, 봉인 개봉, 붓글씨 출현, 서신각↔담소당 전환 애니메이션" },
      { name: "인물 비주얼 가이드", file: "CHARACTER_VISUAL.md", status: "권장", desc: "인물별 초상화 스타일, 전용 컬러·아이콘, 서신각/담소당 차별화 요소" },
      { name: "모션 디자인 가이드", file: "MOTION_GUIDE.md", status: "권장", desc: "서신각(느린 먹물 퍼짐) vs 담소당(빠른 붓 획) 모션 차이 스펙" },
      { name: "사운드 디자인 가이드", file: "SOUND_GUIDE.md", status: "권장", desc: "서신각(밤, 빗소리) vs 담소당(낮, 새소리) 배경음 + 인터랙션 효과음" },
    ]
  },
  {
    category: "개발·운영 문서", icon: "⚙️",
    docs: [
      { name: "개발 환경 셋업 가이드", file: "DEV_SETUP.md", status: "필수", desc: "Flutter/FastAPI 환경, 이중 테마 개발 핫 리로드, Docker Compose" },
      { name: "코딩 컨벤션", file: "CODE_CONVENTION.md", status: "필수", desc: "damsodang_*/seosingak_* 네이밍 프리픽스 규칙, PR 템플릿" },
      { name: "테스트 전략서", file: "TEST_STRATEGY.md", status: "필수", desc: "모드별 페르소나 응답 품질 평가: 담소당 50문항 + 서신각 50문항" },
      { name: "배포 가이드", file: "DEPLOYMENT.md", status: "필수", desc: "CI/CD, 서신각 스케줄러 크론잡, 모니터링 설정" },
      { name: "사료 품질 관리 매뉴얼", file: "SARYO_QA.md", status: "필수", desc: "새 사료 추가 절차, 서신적합도 태깅, 페르소나 응답 QA" },
      { name: "모니터링 대시보드 설계", file: "MONITORING.md", status: "권장", desc: "모드별 API 레이턴시, LLM 비용, 서신각 답장 스케줄러 상태" },
    ]
  },
];

// ════════════════════════════════════════════
// 5. UI PROTOTYPE SCREENS
// ════════════════════════════════════════════
const Phone = ({ children, dark = false }) => (
  <div style={{
    width: "100%", maxWidth: "300px", height: "540px", margin: "0 auto",
    background: dark ? `linear-gradient(180deg, #0D1520 0%, ${C.seosingak} 60%, #0D1520 100%)` : C.cream,
    borderRadius: "24px", overflow: "hidden", position: "relative",
    border: dark ? "2px solid #2A4060" : `2px solid ${C.border}`,
    display: "flex", flexDirection: "column",
    boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
  }}>{children}</div>
);

const screens = [
  {
    id: "inyeon-tteul",
    name: "인연의 뜰",
    desc: "서비스 시작점. 사용자가 고민을 심으면 꽃이 피어나고, 그 향기를 따라 글벗(역사적 인물)이 찾아오는 매칭 화면.",
    render: () => (
      <Phone>
        {/* Garden gradient background */}
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
          background: "linear-gradient(180deg, #1A2E1A 0%, #2D4A2D 20%, #3D5C3D 40%, #4A6B4A 60%, #2D4A2D 80%, #1A2E1A 100%)",
        }} />
        {/* Particle / firefly dots */}
        {[
          { top: "15%", left: "20%", size: 3, opacity: 0.6 },
          { top: "25%", left: "75%", size: 2, opacity: 0.4 },
          { top: "40%", left: "15%", size: 2, opacity: 0.5 },
          { top: "35%", left: "85%", size: 3, opacity: 0.3 },
          { top: "55%", left: "40%", size: 2, opacity: 0.4 },
          { top: "60%", left: "70%", size: 3, opacity: 0.5 },
        ].map((dot, i) => (
          <div key={i} style={{
            position: "absolute", top: dot.top, left: dot.left,
            width: dot.size, height: dot.size, borderRadius: "50%",
            background: `rgba(201,168,76,${dot.opacity})`,
            boxShadow: `0 0 ${dot.size * 3}px rgba(201,168,76,${dot.opacity * 0.5})`,
          }} />
        ))}
        {/* Content */}
        <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", height: "100%" }}>
          {/* Header */}
          <div style={{ padding: "20px 20px 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: "10px", color: "rgba(201,168,76,0.7)", letterSpacing: "4px" }}>글벗</div>
            </div>
            <div style={{
              fontSize: "10px", color: "rgba(232,224,208,0.5)", padding: "4px 10px",
              border: "1px solid rgba(232,224,208,0.15)", borderRadius: "12px",
            }}>인물 직접 선택</div>
          </div>

          {/* Garden scene - center */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 24px" }}>
            <div style={{ fontSize: "10px", color: "rgba(201,168,76,0.6)", letterSpacing: "3px", marginBottom: "8px" }}>緣의 뜰</div>
            <div style={{ fontSize: "22px", fontWeight: 700, color: "#E8E0D0", marginBottom: "6px", letterSpacing: "2px" }}>인연의 뜰</div>
            <div style={{ fontSize: "12px", color: "rgba(184,168,138,0.8)", lineHeight: 1.7, textAlign: "center", marginBottom: "28px" }}>
              고민을 심으면 꽃이 피어나고<br/>그 향기를 따라 글벗이 찾아옵니다
            </div>

            {/* Worry input garden */}
            <div style={{
              width: "100%", borderRadius: "16px", overflow: "hidden",
              background: "rgba(245,240,232,0.06)", border: "1px solid rgba(201,168,76,0.15)",
              backdropFilter: "blur(10px)",
            }}>
              <div style={{ padding: "18px 18px 14px" }}>
                <div style={{ fontSize: "11px", color: C.gold, marginBottom: "10px", fontWeight: 500 }}>오늘의 고민을 심어주세요</div>
                <div style={{
                  fontSize: "14px", color: "rgba(232,224,208,0.9)", lineHeight: 1.8,
                  minHeight: "48px",
                }}>
                  새로운 도전을 하고 싶은데, 주변의 반대가 심해서 자신감이 흔들립니다...
                </div>
              </div>
              <div style={{
                padding: "12px 18px", borderTop: "1px solid rgba(201,168,76,0.1)",
                display: "flex", justifyContent: "space-between", alignItems: "center",
              }}>
                <div style={{ fontSize: "10px", color: "rgba(184,168,138,0.5)" }}>42 / 200자</div>
                <div style={{
                  background: `linear-gradient(135deg, ${C.gold}, #B8922F)`,
                  color: C.dark, padding: "8px 20px", borderRadius: "20px",
                  fontSize: "12px", fontWeight: 600, letterSpacing: "1px",
                }}>🌱 고민 심기</div>
              </div>
            </div>
          </div>

          {/* Recent matches preview */}
          <div style={{ padding: "0 20px 16px" }}>
            <div style={{ fontSize: "10px", color: "rgba(184,168,138,0.5)", marginBottom: "8px" }}>지난 인연</div>
            <div style={{ display: "flex", gap: "8px" }}>
              {[
                { initial: "世", color: "#2D5016", name: "세종대왕" },
                { initial: "李", color: "#1a3a5c", name: "이순신" },
              ].map((c, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", gap: "6px",
                  padding: "6px 12px 6px 6px", borderRadius: "20px",
                  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)",
                }}>
                  <div style={{
                    width: "22px", height: "22px", borderRadius: "50%",
                    background: c.color, display: "flex", alignItems: "center", justifyContent: "center",
                    color: "#E8E0D0", fontSize: "9px", fontWeight: 700,
                  }}>{c.initial}</div>
                  <span style={{ fontSize: "10px", color: "rgba(232,224,208,0.7)" }}>{c.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom nav */}
          <div style={{
            display: "flex", justifyContent: "space-around", padding: "10px 0 12px",
            borderTop: "1px solid rgba(255,255,255,0.06)", background: "rgba(0,0,0,0.2)",
          }}>
            {[
              { label: "인연의 뜰", icon: "🌸", active: true },
              { label: "담소당", icon: "☀️", active: false },
              { label: "서신각", icon: "🌙", active: false },
              { label: "사유록", icon: "📖", active: false },
            ].map((nav, i) => (
              <div key={i} style={{
                textAlign: "center", fontSize: "10px",
                color: nav.active ? C.gold : "rgba(184,168,138,0.4)",
                fontWeight: nav.active ? 600 : 400,
              }}>
                <div style={{ fontSize: "16px", marginBottom: "2px" }}>{nav.icon}</div>
                {nav.label}
              </div>
            ))}
          </div>
        </div>
      </Phone>
    ),
  },
  {
    id: "inyeon-result",
    name: "인연의 뜰 — 매칭 결과",
    desc: "고민을 심은 후 꽃이 피어나고, 향기를 따라 글벗이 찾아온 매칭 결과 화면. 인물 소개 + 사료 근거 + 모드 선택.",
    render: () => (
      <Phone>
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
          background: "linear-gradient(180deg, #1A2E1A 0%, #2D4A2D 30%, #3D5C3D 60%, #2D4A2D 100%)",
        }} />
        {/* Bloom glow */}
        <div style={{
          position: "absolute", top: "15%", left: "50%", transform: "translateX(-50%)",
          width: "200px", height: "200px", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(201,168,76,0.12) 0%, transparent 70%)",
        }} />
        <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", height: "100%" }}>
          <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "12px", color: "rgba(184,168,138,0.6)" }}>‹ 뜰로 돌아가기</span>
          </div>

          <div style={{ flex: 1, padding: "0 20px", display: "flex", flexDirection: "column", alignItems: "center" }}>
            {/* Bloom result */}
            <div style={{ fontSize: "28px", marginBottom: "8px" }}>🌸</div>
            <div style={{ fontSize: "11px", color: C.gold, letterSpacing: "2px", marginBottom: "16px" }}>인연이 닿았습니다</div>

            {/* Character card */}
            <div style={{
              width: "100%", borderRadius: "16px", overflow: "hidden",
              background: "rgba(245,240,232,0.06)", border: "1px solid rgba(201,168,76,0.2)",
            }}>
              <div style={{
                padding: "20px", textAlign: "center",
                background: "rgba(45,80,22,0.3)",
              }}>
                <div style={{
                  width: "56px", height: "56px", borderRadius: "50%", margin: "0 auto 10px",
                  background: "#2D5016", display: "flex", alignItems: "center", justifyContent: "center",
                  color: "#E8E0D0", fontSize: "22px", fontWeight: 700,
                  border: "2px solid rgba(201,168,76,0.3)",
                }}>世</div>
                <div style={{ fontSize: "18px", fontWeight: 700, color: "#E8E0D0", marginBottom: "2px" }}>세종대왕</div>
                <div style={{ fontSize: "11px", color: "rgba(184,168,138,0.7)" }}>1397–1450 · 리더십 · 혁신</div>
              </div>

              <div style={{ padding: "16px 18px" }}>
                <div style={{ fontSize: "11px", color: C.gold, fontWeight: 600, marginBottom: "6px" }}>📜 이 분이 찾아온 이유</div>
                <div style={{ fontSize: "12px", color: "rgba(232,224,208,0.8)", lineHeight: 1.8, marginBottom: "14px" }}>
                  그대의 고민처럼, 세종대왕도 집현전 학사들의 극심한 반대 속에서 훈민정음을 창제하셨습니다. 사료에 기반한 깊은 대화가 가능합니다.
                </div>
                <div style={{
                  fontSize: "10px", color: "rgba(184,168,138,0.6)", padding: "8px 12px",
                  background: "rgba(201,168,76,0.06)", borderRadius: "8px",
                  borderLeft: "2px solid rgba(201,168,76,0.3)",
                }}>
                  학습 사료 423건 · 조선왕조실록, 훈민정음 해례본
                </div>
              </div>
            </div>

            {/* Mode selection */}
            <div style={{ width: "100%", marginTop: "14px", display: "flex", gap: "10px" }}>
              <div style={{
                flex: 1, padding: "14px 12px", borderRadius: "12px", textAlign: "center",
                background: "rgba(26,58,92,0.4)", border: "1px solid rgba(139,168,200,0.2)",
                cursor: "pointer",
              }}>
                <div style={{ fontSize: "16px", marginBottom: "4px" }}>🌙</div>
                <div style={{ fontSize: "13px", fontWeight: 600, color: "#E8E0D0" }}>서신각</div>
                <div style={{ fontSize: "10px", color: "#8BA8C8", marginTop: "2px" }}>먹물 서신으로 기별 올리기</div>
              </div>
              <div style={{
                flex: 1, padding: "14px 12px", borderRadius: "12px", textAlign: "center",
                background: "rgba(107,58,42,0.3)", border: "1px solid rgba(212,184,168,0.2)",
                cursor: "pointer",
              }}>
                <div style={{ fontSize: "16px", marginBottom: "4px" }}>☀️</div>
                <div style={{ fontSize: "13px", fontWeight: 600, color: "#E8E0D0" }}>담소당</div>
                <div style={{ fontSize: "10px", color: "#D4B8A8", marginTop: "2px" }}>실시간 필담으로 글담 나누기</div>
              </div>
            </div>
          </div>

          <div style={{ padding: "12px 20px 16px", textAlign: "center" }}>
            <div style={{ fontSize: "10px", color: "rgba(184,168,138,0.4)" }}>다른 인물과의 인연도 살펴보기</div>
          </div>
        </div>
      </Phone>
    ),
  },
  {
    id: "mode-select",
    name: "모드 선택",
    desc: "인물 선택 후 서신각(먹물 서신)과 담소당(실시간 필담) 중 대화 방식을 선택하는 분기 화면",
    render: () => (
      <Phone>
        <div style={{ padding: "20px 20px 12px" }}>
          <div style={{ fontSize: "11px", color: C.tan, letterSpacing: "3px", marginBottom: "4px" }}>글벗</div>
          <div style={{ fontSize: "18px", fontWeight: 700, color: C.ink }}>세종대왕과의 만남</div>
          <div style={{ fontSize: "12px", color: C.brown, marginTop: "4px" }}>어떤 방식으로 대화를 나누시겠습니까?</div>
        </div>
        <div style={{ flex: 1, padding: "8px 16px", display: "flex", flexDirection: "column", gap: "12px" }}>
          {/* 서신각 카드 */}
          <div style={{
            flex: 1, borderRadius: "16px", padding: "24px 20px",
            background: `linear-gradient(135deg, #0D1520, ${C.seosingak})`,
            border: "1px solid #2A4060", cursor: "pointer",
            display: "flex", flexDirection: "column", justifyContent: "space-between",
          }}>
            <div>
              <div style={{ fontSize: "10px", color: C.gold, letterSpacing: "3px", marginBottom: "6px" }}>書信閣</div>
              <div style={{ fontSize: "20px", fontWeight: 700, color: "#E8E0D0", marginBottom: "4px" }}>서신각</div>
              <div style={{ fontSize: "12px", color: "#8BA8C8", lineHeight: 1.7, marginBottom: "12px" }}>
                먹물 서신으로 기별을 올립니다.<br/>내일 새벽, 답신이 도착합니다.
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {["격식체 서신", "하루 1통", "깊은 사유"].map(t => (
                <span key={t} style={{ fontSize: "10px", color: "#8BA8C8", background: "rgba(139,168,200,0.12)", padding: "3px 10px", borderRadius: "10px" }}>{t}</span>
              ))}
            </div>
          </div>
          {/* 담소당 카드 */}
          <div style={{
            flex: 1, borderRadius: "16px", padding: "24px 20px",
            background: `linear-gradient(135deg, #FBF6EE, ${C.cream})`,
            border: `1px solid ${C.border}`, cursor: "pointer",
            display: "flex", flexDirection: "column", justifyContent: "space-between",
          }}>
            <div>
              <div style={{ fontSize: "10px", color: C.damsodang, letterSpacing: "3px", marginBottom: "6px" }}>談笑堂</div>
              <div style={{ fontSize: "20px", fontWeight: 700, color: C.damsodang, marginBottom: "4px" }}>담소당</div>
              <div style={{ fontSize: "12px", color: C.brown, lineHeight: 1.7, marginBottom: "12px" }}>
                실시간 필담으로 글담을 나눕니다.<br/>지금 바로 대화가 시작됩니다.
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {["자연체 대화", "실시간 응답", "즉석 글담"].map(t => (
                <span key={t} style={{ fontSize: "10px", color: C.damsodang, background: `${C.damsodang}12`, padding: "3px 10px", borderRadius: "10px" }}>{t}</span>
              ))}
            </div>
          </div>
        </div>
        <div style={{ padding: "12px 16px", textAlign: "center" }}>
          <div style={{ fontSize: "11px", color: C.tan }}>언제든 모드를 전환할 수 있습니다</div>
        </div>
      </Phone>
    ),
  },
  {
    id: "damsodang",
    name: "담소당 (실시간 필담)",
    desc: "적갈색·크림 낮 테마. 붓으로 빠르게 글담을 나누는 실시간 채팅 화면. 사료 토글 카드 포함.",
    render: () => (
      <Phone>
        <div style={{
          padding: "14px 18px", background: C.damsodang,
          display: "flex", alignItems: "center", gap: "10px",
        }}>
          <div style={{ fontSize: "12px", color: "#D4B8A8" }}>‹</div>
          <div style={{
            width: "34px", height: "34px", borderRadius: "50%",
            background: "rgba(255,255,255,0.15)", display: "flex",
            alignItems: "center", justifyContent: "center",
            color: "#F5F0E8", fontSize: "13px", fontWeight: 700,
          }}>世</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "#F5F0E8" }}>세종대왕</div>
            <div style={{ fontSize: "10px", color: "#D4B8A8" }}>담소당 · 글담 나누기</div>
          </div>
          <div style={{ fontSize: "10px", color: "#D4B8A8", padding: "3px 8px", border: "1px solid #D4B8A850", borderRadius: "10px" }}>서신각</div>
        </div>
        <div style={{ flex: 1, padding: "14px", overflowY: "auto", background: "#FBF6EE" }}>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "14px" }}>
            <div style={{
              maxWidth: "78%", background: C.damsodang, color: "#fff",
              padding: "11px 14px", borderRadius: "14px 14px 4px 14px",
              fontSize: "13px", lineHeight: 1.7,
            }}>새로운 도전을 하고 싶은데, 주변의 반대가 심합니다.</div>
          </div>
          <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
            <div style={{
              width: "26px", height: "26px", borderRadius: "50%", flexShrink: 0,
              background: C.damsodang, display: "flex", alignItems: "center", justifyContent: "center",
              color: "#F5F0E8", fontSize: "10px", fontWeight: 700,
            }}>世</div>
            <div>
              <div style={{
                maxWidth: "100%", background: C.warmWhite, border: `1px solid ${C.border}`,
                padding: "12px 14px", borderRadius: "4px 14px 14px 14px",
                fontSize: "13px", lineHeight: 1.8, color: C.ink,
              }}>
                허허, 그 마음을 어찌 모르겠소. 내가 한글을 만들겠다 하였을 때, 집현전 학사들조차 목소리를 높여 반대하였소. 그러나 백성이 자기 뜻을 글로 펴지 못하는 것을 차마 두고 볼 수가 없었소.
              </div>
              {/* 사료 카드 */}
              <div style={{
                marginTop: "6px", padding: "8px 12px",
                background: "#F5F0E8", borderRadius: "8px", borderLeft: `3px solid ${C.gold}`,
                fontSize: "11px", color: C.brown,
              }}>
                <div style={{ fontWeight: 600, color: C.accent, marginBottom: "2px" }}>📚 세종실록 25년 12월</div>
                "나랏말싸미 듕귁에 달아..."
              </div>
            </div>
          </div>
        </div>
        <div style={{
          padding: "10px 14px", borderTop: `1px solid ${C.border}`,
          display: "flex", gap: "8px", alignItems: "center", background: C.paper,
        }}>
          <div style={{
            flex: 1, background: C.cream, border: `1px solid ${C.border}`,
            borderRadius: "18px", padding: "9px 14px", fontSize: "12px", color: C.tan,
          }}>글담을 나누세요...</div>
          <div style={{
            width: "34px", height: "34px", borderRadius: "50%",
            background: C.damsodang, display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontSize: "13px",
          }}>↑</div>
        </div>
      </Phone>
    ),
  },
  {
    id: "seosingak-inbox",
    name: "서신각 수신함",
    desc: "남색·금색 밤 테마. 봉인된 먹물 서신이 도착하는 고요한 수신함. 봉인 개봉 인터랙션.",
    render: () => (
      <Phone dark>
        <div style={{ padding: "20px 20px 14px" }}>
          <div style={{ fontSize: "10px", color: C.gold, letterSpacing: "4px", marginBottom: "4px" }}>書信閣</div>
          <div style={{ fontSize: "18px", fontWeight: 700, color: "#E8E0D0" }}>서신각</div>
          <div style={{ fontSize: "11px", color: "#8BA8C8", marginTop: "4px" }}>도착한 서신 2통 · 미열람 1통</div>
        </div>
        <div style={{ flex: 1, padding: "0 16px", overflowY: "auto" }}>
          {/* 미열람 서신 */}
          <div style={{
            background: "rgba(201,168,76,0.06)", border: `1px solid rgba(201,168,76,0.2)`,
            borderRadius: "12px", padding: "18px", marginBottom: "12px", position: "relative",
          }}>
            <div style={{
              position: "absolute", top: "-7px", right: "14px",
              background: C.gold, color: C.dark, fontSize: "9px",
              fontWeight: 700, padding: "2px 8px", borderRadius: "6px",
            }}>기별 도착</div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
              <div style={{
                width: "36px", height: "36px", borderRadius: "50%",
                background: "#1a3a5c", display: "flex", alignItems: "center", justifyContent: "center",
                color: "#E8E0D0", fontSize: "13px", fontWeight: 700,
              }}>李</div>
              <div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#E8E0D0" }}>이순신 장군의 서신</div>
                <div style={{ fontSize: "10px", color: "#8BA8C8" }}>오늘 새벽 도착 · 먹물 서신</div>
              </div>
            </div>
            <div style={{
              background: "rgba(201,168,76,0.04)", border: `1px dashed rgba(201,168,76,0.25)`,
              borderRadius: "8px", padding: "20px", textAlign: "center",
            }}>
              <div style={{ fontSize: "24px", marginBottom: "6px" }}>🔒</div>
              <div style={{ fontSize: "11px", color: C.gold, letterSpacing: "1px" }}>봉인을 열어 서신을 읽으세요</div>
            </div>
          </div>
          {/* 열람된 서신 */}
          <div style={{
            background: "rgba(255,255,255,0.03)", border: `1px solid rgba(255,255,255,0.06)`,
            borderRadius: "12px", padding: "18px",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
              <div style={{
                width: "36px", height: "36px", borderRadius: "50%",
                background: "#2D5016", display: "flex", alignItems: "center", justifyContent: "center",
                color: "#E8E0D0", fontSize: "13px", fontWeight: 700,
              }}>世</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#E8E0D0" }}>세종대왕의 서신</div>
                <div style={{ fontSize: "10px", color: "#6B8AAD" }}>어제 저녁 도착 · 읽음</div>
              </div>
            </div>
            <div style={{ fontSize: "12px", color: "#8BA8C8", lineHeight: 1.7, paddingLeft: "46px" }}>
              "그대의 기별을 받고 밤새 사유하였사옵니다..."
            </div>
          </div>
        </div>
        <div style={{ padding: "14px 16px" }}>
          <div style={{
            background: `linear-gradient(135deg, ${C.gold}, #B8922F)`, color: C.dark,
            textAlign: "center", padding: "12px", borderRadius: "12px",
            fontWeight: 600, fontSize: "13px", cursor: "pointer", letterSpacing: "1px",
          }}>✉ 기별 올리기</div>
        </div>
      </Phone>
    ),
  },
  {
    id: "seosingak-compose",
    name: "서신각 편지 쓰기",
    desc: "한지 편지지 위에 먹물로 기별을 올리는 작성 화면. 세로쓰기 옵션과 참조 서찰.",
    render: () => (
      <Phone dark>
        <div style={{
          padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between",
          borderBottom: "1px solid rgba(201,168,76,0.15)",
        }}>
          <div style={{ fontSize: "12px", color: "#8BA8C8" }}>취소</div>
          <div style={{ fontSize: "14px", fontWeight: 600, color: "#E8E0D0" }}>기별 올리기</div>
          <div style={{ fontSize: "12px", color: C.gold, fontWeight: 600 }}>발송</div>
        </div>
        <div style={{ padding: "14px 18px", display: "flex", alignItems: "center", gap: "10px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          <span style={{ fontSize: "11px", color: "#6B8AAD" }}>받는 분</span>
          <div style={{
            display: "flex", alignItems: "center", gap: "6px",
            background: "rgba(201,168,76,0.08)", padding: "4px 10px", borderRadius: "12px",
          }}>
            <div style={{
              width: "20px", height: "20px", borderRadius: "50%",
              background: "#2D5016", display: "flex", alignItems: "center", justifyContent: "center",
              color: "#E8E0D0", fontSize: "8px", fontWeight: 700,
            }}>世</div>
            <span style={{ fontSize: "12px", color: "#E8E0D0" }}>세종대왕</span>
          </div>
        </div>
        {/* 편지지 영역 */}
        <div style={{
          flex: 1, margin: "14px 16px", borderRadius: "8px",
          background: "linear-gradient(180deg, #F5F0E8, #EDE7D9)",
          border: `1px solid ${C.gold}30`,
          padding: "20px 18px",
          position: "relative",
        }}>
          {/* 세로 줄 */}
          {[0,1,2,3,4,5,6].map(i => (
            <div key={i} style={{
              position: "absolute", top: "16px", bottom: "16px",
              left: `${14 + i * 13}%`,
              width: "1px", background: `rgba(201,168,76,0.15)`,
            }} />
          ))}
          <div style={{
            fontSize: "14px", color: C.ink, lineHeight: 2.2,
            position: "relative", zIndex: 1,
          }}>
            전하께 여쭤옵기 황송하오나, 요즘 새로운 일을 도모하려 하는데 주변의 만류가 극심하여 고심이 깊사옵니다...
          </div>
          <div style={{
            position: "absolute", bottom: "12px", right: "14px",
            fontSize: "10px", color: C.tan,
          }}>128 / 500자</div>
        </div>
        <div style={{ padding: "10px 16px 14px", display: "flex", gap: "8px" }}>
          <div style={{
            flex: 1, textAlign: "center", padding: "10px",
            border: "1px solid rgba(201,168,76,0.2)", borderRadius: "8px",
            fontSize: "11px", color: "#8BA8C8",
          }}>세로쓰기 전환</div>
          <div style={{
            flex: 1, textAlign: "center", padding: "10px",
            border: "1px solid rgba(201,168,76,0.2)", borderRadius: "8px",
            fontSize: "11px", color: "#8BA8C8",
          }}>지난 서신 참조</div>
        </div>
      </Phone>
    ),
  },
  {
    id: "seosingak-read",
    name: "서신각 서신 열람",
    desc: "봉인 개봉 후 먹물 서신 본문을 읽는 화면. 하단에 참조 서찰(사료 출처) 첨부.",
    render: () => (
      <Phone dark>
        <div style={{
          padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between",
          borderBottom: "1px solid rgba(201,168,76,0.15)",
        }}>
          <div style={{ fontSize: "12px", color: "#8BA8C8" }}>‹ 서신각</div>
          <div style={{ fontSize: "14px", fontWeight: 600, color: "#E8E0D0" }}>이순신 장군의 서신</div>
          <div style={{ fontSize: "12px", color: C.gold }}>답신</div>
        </div>
        <div style={{ flex: 1, padding: "18px", overflowY: "auto" }}>
          {/* 서신 본문 */}
          <div style={{
            background: "linear-gradient(180deg, #F5F0E8, #EDE7D9)",
            borderRadius: "10px", padding: "24px 20px",
            border: `1px solid ${C.gold}30`,
            position: "relative",
          }}>
            <div style={{
              position: "absolute", top: 0, left: 0, right: 0, height: "3px",
              background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`,
              borderRadius: "10px 10px 0 0",
            }} />
            <div style={{ fontSize: "11px", color: C.accent, fontWeight: 600, marginBottom: "2px" }}>이순신 장군 올림</div>
            <div style={{ fontSize: "10px", color: C.tan, marginBottom: "14px" }}>임진년 겨울, 한산도 진중에서</div>
            <div style={{ fontSize: "14px", color: C.ink, lineHeight: 2.2 }}>
              그대의 기별을 받고 진중에서 깊이 생각하였소이다. 반대하는 이가 많다 하였으니, 그 심정 충분히 헤아리겠소이다. 나 또한 조정의 의심과 견제 속에서 싸움을 치러야 했사옵니다. 그러나 옳다고 믿는 바를 행하지 않으면 후회가 남는 법이오...
            </div>
          </div>
          {/* 참조 서찰 */}
          <div style={{
            marginTop: "14px", padding: "14px 16px",
            background: "rgba(201,168,76,0.06)", borderRadius: "8px",
            border: `1px solid rgba(201,168,76,0.15)`,
          }}>
            <div style={{ fontSize: "11px", color: C.gold, fontWeight: 600, marginBottom: "8px", letterSpacing: "1px" }}>📜 참조 서찰 (사료 출처)</div>
            <div style={{ fontSize: "12px", color: "#8BA8C8", lineHeight: 1.8 }}>
              난중일기, 임진년 7월 15일 — 조정의 뜻이 심히 어긋나 가슴이 답답하기 그지없다...
            </div>
            <div style={{
              marginTop: "8px", textAlign: "center", padding: "8px",
              border: "1px solid rgba(201,168,76,0.2)", borderRadius: "6px",
              fontSize: "11px", color: C.gold, cursor: "pointer",
            }}>원문 전체 보기</div>
          </div>
        </div>
      </Phone>
    ),
  },
];

// ════════════════════════════════════════════
// 6. ROADMAP + DOCUMENTS INTEGRATED DATA
// ════════════════════════════════════════════
const roadmapPhases = [
  {
    phase: "Phase 1 — MVP", duration: "8주", color: C.green,
    goal: "담소당(실시간 필담) + 서신각(먹물 서신) 이중 모드의 핵심 가치 검증. 세종대왕·이순신 2인물.",
    docs: [
      { name: "PRD (제품 요구사항 정의서)", due: "착수 전", status: "필수" },
      { name: "세계관 네이밍 체계서", due: "착수 전", status: "필수" },
      { name: "정보 구조도 (IA)", due: "착수 전", status: "필수" },
      { name: "유저 스토리 맵", due: "착수 전", status: "필수" },
      { name: "시스템 아키텍처 설계서", due: "1주차", status: "필수" },
      { name: "DB 스키마 설계서", due: "2주차", status: "필수" },
      { name: "API 명세서 (OpenAPI)", due: "2주차", status: "필수" },
      { name: "사료 파이프라인 명세서", due: "1주차", status: "필수" },
      { name: "담소당 프롬프트 가이드", due: "3주차", status: "필수" },
      { name: "서신각 프롬프트 가이드", due: "3주차", status: "필수" },
      { name: "UI 디자인 시스템", due: "2주차", status: "필수" },
      { name: "와이어프레임 (전체 화면)", due: "2주차", status: "필수" },
      { name: "고해상도 목업", due: "3주차", status: "필수" },
      { name: "개발 환경 셋업 가이드", due: "1주차", status: "필수" },
      { name: "코딩 컨벤션", due: "1주차", status: "필수" },
    ],
    tracks: [
      { track: "사료 파이프라인", weeks: "1–3주", tasks: [
        "조선왕조실록·난중일기 크롤러 개발",
        "한문→현대어 병렬 정제 (세종·이순신)",
        "서신적합도 태깅 추가 (서신각 RAG용)",
        "Pinecone 컬렉션 구축 (2인물 × ~400건)",
      ]},
      { track: "AI 엔진 (이중 프롬프트)", weeks: "2–5주", tasks: [
        "RAG 파이프라인 구축 (공통 검색 → 모드별 조립 → 생성)",
        "담소당 시스템 프롬프트 개발 (자연체, 즉석 글담 톤)",
        "서신각 시스템 프롬프트 개발 (격식체, 서신 구조)",
        "ToneAdapter: 동일 인물의 모드별 어투 전환",
        "LetterComposer: 서신각 전용 서신 형식 구성기",
        "환각 방지 필터 v1 + 사료 출처 추적기",
      ]},
      { track: "백엔드", weeks: "3–6주", tasks: [
        "FastAPI — /damsodang/*, /seosingak/* 네임스페이스 분리",
        "담소당 WebSocket 실시간 스트리밍",
        "서신각 REST API + letter_scheduler (크론 비동기 답장)",
        "PostgreSQL: damsodang_messages + seosingak_letters 분리",
        "Redis 세션 캐시 + Firebase Auth/FCM",
      ]},
      { track: "Flutter 앱", weeks: "3–7주", tasks: [
        "이중 테마: 담소당(적갈색 낮) / 서신각(남색 밤)",
        "인연의 문 온보딩 + 인물 선택 + 모드 선택",
        "담소당: 필담 채팅 UI + 붓 스트리밍 + 사료 카드",
        "서신각: 수신함 + 편지 작성 + 봉인 개봉 열람",
        "모드 전환 애니메이션 (낮↔밤 트랜지션)",
      ]},
      { track: "QA·출시", weeks: "7–8주", tasks: [
        "페르소나 품질: 담소당 50문항 + 서신각 50문항",
        "UI/UX 유저 테스트 10명 (모드 전환 직관성)",
        "TestFlight / 내부 배포 · 버그 수정",
      ]},
    ]
  },
  {
    phase: "Phase 2 — 기능 확장", duration: "12주 (9–20주차)", color: C.accent,
    goal: "캐릭터 4인 완성, 인연의 뜰(고민 매칭), 논단(토론), 사유록(기록) 완성",
    docs: [
      { name: "경쟁사 분석서", due: "9주차", status: "권장" },
      { name: "사업 모델 캔버스", due: "10주차", status: "권장" },
      { name: "인물 비주얼 가이드 (4인 확장)", due: "9주차", status: "필수" },
      { name: "인터랙션 프로토타입 (논단·인연의뜰)", due: "13주차", status: "필수" },
      { name: "모션 디자인 가이드", due: "10주차", status: "권장" },
      { name: "사운드 디자인 가이드", due: "12주차", status: "권장" },
      { name: "RAG 파이프라인 설계서 v2", due: "9주차", status: "필수" },
      { name: "테스트 전략서", due: "17주차", status: "필수" },
      { name: "배포 가이드 (앱스토어)", due: "18주차", status: "필수" },
    ],
    tracks: [
      { track: "캐릭터 확장", weeks: "9–12주", tasks: [
        "허난설헌·유관순 사료 수집·정제·임베딩",
        "4인물 × 2모드 = 8세트 시스템 프롬프트 완성",
        "인물별 전용 컬러·UI 요소 적용",
      ]},
      { track: "인연의 뜰 (고민 매칭)", weeks: "13–16주", tasks: [
        "CharacterMatcher: 고민 → 최적 인물 추천 엔진",
        "인연의 뜰 UI + 매칭 근거 설명 카드",
        "매칭 후 서신각/담소당 모드 선택 분기",
      ]},
      { track: "논단 (시대 교차 토론)", weeks: "15–19주", tasks: [
        "논단 세션 API + 2인물 동시 응답 WebSocket",
        "토론 관전/참여 모드 UI",
        "토론 주제 프리셋 10개 + 사용자 정의 주제",
      ]},
      { track: "사유록 + 출시", weeks: "17–20주", tasks: [
        "사유록: 글담·서신 기록, 인사이트 태깅, 검색",
        "앱스토어·구글플레이 출시 준비",
        "랜딩 페이지 · 소셜 마케팅 · 베타 100명",
      ]},
    ]
  },
  {
    phase: "Phase 3 — 확장·수익화", duration: "16주 (21–36주차)", color: C.blue,
    goal: "강학당(B2B 교육), 무명 인물 시리즈, 다국어 지원, 프리미엄 수익 모델",
    docs: [
      { name: "강학당 교사 어드민 PRD", due: "21주차", status: "필수" },
      { name: "B2B 가격 정책서", due: "22주차", status: "필수" },
      { name: "다국어 번역 파이프라인 명세", due: "29주차", status: "필수" },
      { name: "사료 품질 관리 매뉴얼", due: "21주차", status: "필수" },
      { name: "모니터링 대시보드 설계", due: "23주차", status: "권장" },
      { name: "인시던트 대응 플레이북", due: "25주차", status: "권장" },
    ],
    tracks: [
      { track: "강학당 B2B", weeks: "21–28주", tasks: [
        "교사 어드민: 수업 세션, 인물/모드/주제 설정",
        "학생별 대화 리포트 자동 생성 (담소당+서신각 통합)",
        "교육기관 가격 정책 · 파일럿 학교 3곳",
      ]},
      { track: "무명 인물 시리즈", weeks: "25–30주", tasks: [
        "조선 노비, 임진왜란 민간인 등 《지암일기》 기반",
        "무명 인물 전용 UI 테마 + 서신각/담소당 적용",
      ]},
      { track: "다국어·프리미엄", weeks: "29–36주", tasks: [
        "영문·일문 사료 번역 파이프라인",
        "프리미엄 플랜: 서신각 무제한, 논단 고급 주제",
        "앱 다국어 리소스 (i18n) · 글로벌 출시",
      ]},
    ]
  },
];

// ════════════════════════════════════════════
// 7. EXECUTION CHECKLIST DATA
// ════════════════════════════════════════════
const checklistData = [
  {
    phase: "착수 전 (Pre-Phase)", color: C.dark, weeks: "D-2주 ~ D-Day",
    categories: [
      { cat: "기획", items: [
        { task: "PRD 작성 — 이중 모드(서신각/담소당) 체계 반영", owner: "PM", critical: true },
        { task: "세계관 네이밍 체계서 확정", owner: "PM", critical: true },
        { task: "정보 구조도(IA) — 모드 분기 포함 15화면 정의", owner: "PM/디자인", critical: true },
        { task: "유저 스토리 맵 — 담소당/서신각 여정 분리 작성", owner: "PM", critical: true },
        { task: "경쟁사 분석 (역사 AI / 비동기 AI 서비스)", owner: "PM", critical: false },
      ]},
      { cat: "설계", items: [
        { task: "시스템 아키텍처 설계서 — 6-레이어 구조 확정", owner: "백엔드 리드", critical: true },
        { task: "DB 스키마 — damsodang_messages / seosingak_letters 분리", owner: "백엔드", critical: true },
        { task: "API 명세서 — /damsodang/*, /seosingak/* 네임스페이스", owner: "백엔드", critical: true },
      ]},
      { cat: "디자인", items: [
        { task: "UI 디자인 시스템 — 이중 테마(남색 밤/적갈색 낮) 정의", owner: "디자이너", critical: true },
        { task: "와이어프레임 15화면 (담소당 6 + 서신각 5 + 공통 4)", owner: "디자이너", critical: true },
        { task: "인물 초상화 4인 에셋 준비 (또는 외주)", owner: "디자이너", critical: false },
      ]},
      { cat: "인프라", items: [
        { task: "개발 환경 셋업 가이드 작성", owner: "DevOps", critical: true },
        { task: "코딩 컨벤션 확정 (damsodang_*/seosingak_* 프리픽스)", owner: "테크 리드", critical: true },
        { task: "GitHub 리포, Docker Compose, CI 초기 셋업", owner: "DevOps", critical: true },
        { task: "Pinecone 계정 · Firebase 프로젝트 · AWS 계정 준비", owner: "DevOps", critical: true },
      ]},
    ]
  },
  {
    phase: "Phase 1 — MVP (1–8주)", color: C.green, weeks: "8주",
    categories: [
      { cat: "사료 (1–3주)", items: [
        { task: "조선왕조실록 크롤러 개발 + 세종 관련 사료 수집", owner: "데이터", critical: true },
        { task: "난중일기 크롤러 개발 + 이순신 사료 수집", owner: "데이터", critical: true },
        { task: "한문→현대어 병렬 정제 (세종 200건 + 이순신 200건)", owner: "데이터", critical: true },
        { task: "의미 단위 청킹 + 서신적합도 태깅", owner: "데이터", critical: true },
        { task: "Ko-SBERT 임베딩 생성 + Pinecone 업로드", owner: "데이터", critical: true },
        { task: "사료 파이프라인 명세서 완성", owner: "데이터", critical: true },
      ]},
      { cat: "AI 엔진 (2–5주)", items: [
        { task: "RAG 파이프라인: 검색 → 모드별 조립 → LLM 생성", owner: "AI", critical: true },
        { task: "담소당 프롬프트 가이드 작성 + 세종/이순신 프롬프트", owner: "AI/PM", critical: true },
        { task: "서신각 프롬프트 가이드 작성 + 세종/이순신 프롬프트", owner: "AI/PM", critical: true },
        { task: "ToneAdapter 모드별 어투 전환 구현", owner: "AI", critical: true },
        { task: "LetterComposer 서신 형식(인사→본문→맺음) 구현", owner: "AI", critical: true },
        { task: "HallucinationFilter v1 + SourceTracker 구현", owner: "AI", critical: true },
        { task: "Claude API 연동 + 스트리밍/배치 분기", owner: "AI", critical: true },
      ]},
      { cat: "백엔드 (3–6주)", items: [
        { task: "FastAPI 프로젝트 셋업 + 미들웨어 (Auth/RateLimit)", owner: "백엔드", critical: true },
        { task: "/damsodang/message POST + /damsodang/stream WS", owner: "백엔드", critical: true },
        { task: "/seosingak/send, /inbox, /open/{id} REST API", owner: "백엔드", critical: true },
        { task: "letter_scheduler 크론 기반 비동기 답장 스케줄러", owner: "백엔드", critical: true },
        { task: "PostgreSQL 스키마 마이그레이션 + 시딩", owner: "백엔드", critical: true },
        { task: "Redis 세션 캐시 + 컨텍스트 윈도우 관리", owner: "백엔드", critical: true },
        { task: "Firebase Auth 연동 + FCM 푸시 (서신각 도착 알림)", owner: "백엔드", critical: true },
      ]},
      { cat: "Flutter 앱 (3–7주)", items: [
        { task: "이중 테마 시스템: seosingak_theme + damsodang_theme", owner: "프론트", critical: true },
        { task: "인연의 문 온보딩 화면 + 문 열기 애니메이션", owner: "프론트", critical: true },
        { task: "인물 선택 화면 + 모드 선택(서신각/담소당) 분기", owner: "프론트", critical: true },
        { task: "담소당: pildam_bubble + brush_typing_indicator", owner: "프론트", critical: true },
        { task: "담소당: saryo_toggle_card (사료 출처 토글)", owner: "프론트", critical: true },
        { task: "서신각: sealed_envelope + wax_seal_break 위젯", owner: "프론트", critical: true },
        { task: "서신각: hanji_letterpad + 편지 작성 UI", owner: "프론트", critical: true },
        { task: "서신각: chamjo_seochal 참조 서찰 위젯", owner: "프론트", critical: true },
        { task: "모드 전환 트랜지션 (낮↔밤 애니메이션)", owner: "프론트", critical: false },
        { task: "고해상도 목업 최종 확정 (디자인 팀 협업)", owner: "디자이너", critical: true },
      ]},
      { cat: "QA·출시 (7–8주)", items: [
        { task: "담소당 페르소나 응답 품질 50문항 평가", owner: "QA/PM", critical: true },
        { task: "서신각 서신 톤 적합성 50문항 평가", owner: "QA/PM", critical: true },
        { task: "환각 발생률 측정 (목표 ≤5%)", owner: "AI/QA", critical: true },
        { task: "UI/UX 유저 테스트 10명 (모드 전환 직관성 중점)", owner: "PM/디자인", critical: true },
        { task: "성능 테스트: 담소당 TTFT <800ms, 서신각 E2E <4s", owner: "백엔드/QA", critical: true },
        { task: "TestFlight / 내부 배포", owner: "DevOps", critical: true },
        { task: "버그 수정 + 성능 최적화 스프린트", owner: "전체", critical: true },
      ]},
    ]
  },
  {
    phase: "Phase 2 — 기능 확장 (9–20주)", color: C.accent, weeks: "12주",
    categories: [
      { cat: "캐릭터 확장 (9–12주)", items: [
        { task: "허난설헌 사료 수집·정제·임베딩 (~200건)", owner: "데이터", critical: true },
        { task: "유관순 사료 수집·정제·임베딩 (~150건)", owner: "데이터", critical: true },
        { task: "4인물 × 2모드 = 8세트 시스템 프롬프트 완성", owner: "AI/PM", critical: true },
        { task: "인물 비주얼 가이드 확정 (전용 컬러·UI 요소)", owner: "디자이너", critical: true },
        { task: "RAG 파이프라인 설계서 v2 (4인물 전략)", owner: "AI", critical: true },
      ]},
      { cat: "인연의 뜰 (13–16주)", items: [
        { task: "CharacterMatcher 엔진 개발 (고민→인물 추천)", owner: "AI", critical: true },
        { task: "인연의 뜰 인터랙션 프로토타입 디자인", owner: "디자이너", critical: true },
        { task: "인연의 뜰 Flutter UI + 매칭 근거 설명 카드", owner: "프론트", critical: true },
        { task: "POST /inyeon/recommend API 개발", owner: "백엔드", critical: true },
        { task: "매칭 후 서신각/담소당 모드 선택 분기 연결", owner: "프론트/백엔드", critical: true },
      ]},
      { cat: "논단 (15–19주)", items: [
        { task: "논단 세션 API + 2인물 동시 응답 WebSocket", owner: "백엔드/AI", critical: true },
        { task: "논단 인터랙션 프로토타입 디자인", owner: "디자이너", critical: true },
        { task: "토론 관전/참여 모드 Flutter UI", owner: "프론트", critical: true },
        { task: "토론 주제 프리셋 10개 기획·선정", owner: "PM", critical: false },
      ]},
      { cat: "사유록 + 출시 (17–20주)", items: [
        { task: "사유록: 글담·서신 통합 기록, 인사이트 태깅", owner: "프론트/백엔드", critical: true },
        { task: "테스트 전략서 작성 (통합 테스트 범위 정의)", owner: "QA", critical: true },
        { task: "배포 가이드 작성 (앱스토어·구글플레이)", owner: "DevOps", critical: true },
        { task: "앱스토어 심사 제출 + 랜딩 페이지 제작", owner: "PM/디자인", critical: true },
        { task: "소셜 마케팅 + 베타 테스터 100명 모집", owner: "PM", critical: false },
        { task: "모션 디자인 가이드 완성", owner: "디자이너", critical: false },
        { task: "사운드 디자인 가이드 완성 + 에셋 적용", owner: "디자이너", critical: false },
      ]},
    ]
  },
  {
    phase: "Phase 3 — 확장·수익화 (21–36주)", color: C.blue, weeks: "16주",
    categories: [
      { cat: "강학당 B2B (21–28주)", items: [
        { task: "강학당 교사 어드민 PRD 작성", owner: "PM", critical: true },
        { task: "교사 어드민 대시보드 UI 디자인 + 개발", owner: "프론트/백엔드", critical: true },
        { task: "수업 세션 생성·관리 API", owner: "백엔드", critical: true },
        { task: "학생별 대화 리포트 자동 생성 (담소당+서신각 통합)", owner: "AI/백엔드", critical: true },
        { task: "B2B 가격 정책서 수립", owner: "PM", critical: true },
        { task: "파일럿 학교 3곳 섭외 + 피드백 수집", owner: "PM", critical: true },
        { task: "사료 품질 관리 매뉴얼 작성", owner: "데이터/QA", critical: true },
      ]},
      { cat: "무명 인물 + 다국어 (25–36주)", items: [
        { task: "《지암일기》 기반 무명 인물 사료 수집·정제", owner: "데이터", critical: true },
        { task: "무명 인물 페르소나 프롬프트 개발", owner: "AI/PM", critical: true },
        { task: "무명 인물 전용 UI 테마 디자인", owner: "디자이너", critical: false },
        { task: "다국어 번역 파이프라인 명세 작성", owner: "데이터", critical: true },
        { task: "영문·일문 사료 번역 + 다국어 프롬프트 어댑터", owner: "데이터/AI", critical: true },
        { task: "앱 i18n 리소스 적용 + 글로벌 출시", owner: "프론트/DevOps", critical: true },
        { task: "프리미엄 플랜: 서신각 무제한, 논단 고급 주제", owner: "PM/백엔드", critical: true },
        { task: "모니터링 대시보드 설계 + 구축", owner: "DevOps", critical: false },
        { task: "인시던트 대응 플레이북 작성", owner: "DevOps/PM", critical: false },
      ]},
    ]
  },
];

// ════════════════════════════════════════════
// MAIN COMPONENT
// ════════════════════════════════════════════
export default function Blueprint() {
  const [activeTab, setActiveTab] = useState("naming");
  const [expandedArch, setExpandedArch] = useState(null);
  const [activeScreen, setActiveScreen] = useState(0);
  const [expandedPhase, setExpandedPhase] = useState(0);
  const [expandedCheck, setExpandedCheck] = useState(0);
  const [showTree, setShowTree] = useState(false);

  return (
    <div style={{ minHeight: "100vh", background: "#EDEAE3", fontFamily: "'Noto Serif KR', 'Georgia', serif", color: C.ink }}>
      <link href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@300;400;500;600;700;900&display=swap" rel="stylesheet" />

      {/* HEADER */}
      <div style={{
        background: `linear-gradient(135deg, ${C.ink} 0%, ${C.dark} 50%, ${C.ink} 100%)`,
        padding: "36px 24px 24px", textAlign: "center", position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundImage: "radial-gradient(circle at 30% 50%, rgba(201,168,76,0.06) 0%, transparent 50%)" }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginBottom: "6px" }}>
            <span style={{ color: C.gold, fontSize: "14px", fontWeight: 700, letterSpacing: "3px" }}>글벗</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "16px", marginBottom: "10px" }}>
            <span style={{ color: "#8BA8C8", fontSize: "11px", letterSpacing: "2px" }}>書信閣</span>
            <span style={{ color: C.tan, fontSize: "10px" }}>+</span>
            <span style={{ color: "#D4B8A8", fontSize: "11px", letterSpacing: "2px" }}>談笑堂</span>
          </div>
          <h1 style={{ color: C.cream, fontSize: "22px", fontWeight: 700, margin: "0 0 4px" }}>종합 프로젝트 설계서 v2</h1>
          <div style={{ color: C.tan, fontSize: "11px", fontWeight: 300 }}>이중 모드 체계 · 전체 기획·설계·로드맵</div>
        </div>
      </div>

      {/* TAB NAV */}
      <div style={{
        display: "flex", overflowX: "auto", gap: "1px", padding: "0 4px",
        borderBottom: `1px solid ${C.border}`, background: "#E5E0D6",
        WebkitOverflowScrolling: "touch",
      }}>
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
            padding: "10px 11px", border: "none", flexShrink: 0,
            borderBottom: activeTab === tab.id ? `3px solid ${C.accent}` : "3px solid transparent",
            background: "transparent", color: activeTab === tab.id ? C.ink : C.tan,
            fontFamily: "'Noto Serif KR', serif", fontSize: "12px",
            fontWeight: activeTab === tab.id ? 600 : 400,
            cursor: "pointer", whiteSpace: "nowrap",
          }}>
            <span style={{ fontSize: "9px", display: "block", color: activeTab === tab.id ? C.accent : C.tan, marginBottom: "1px" }}>{tab.hanja}</span>
            {tab.label}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: "960px", margin: "0 auto", padding: "24px 16px 60px" }}>

        {/* ══════ NAMING SYSTEM TAB ══════ */}
        {activeTab === "naming" && (
          <div>
            <SectionTitle sub="장소·행위·도구 3차원 네이밍 체계와 앱 내 공간 맵, 모드별 UX 차별화">세계관 네이밍 체계</SectionTitle>

            {/* 3-Dimension Table */}
            <Card style={{ marginBottom: "16px", overflowX: "auto" }}>
              <div style={{ fontSize: "14px", fontWeight: 600, color: C.accent, marginBottom: "16px" }}>3차원 네이밍 매트릭스</div>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                <thead>
                  <tr style={{ borderBottom: `2px solid ${C.border}` }}>
                    <th style={{ padding: "10px 12px", textAlign: "left", color: C.tan, fontWeight: 500, width: "20%" }}>구분</th>
                    <th style={{ padding: "10px 12px", textAlign: "left", color: C.seosingak, fontWeight: 600, width: "40%" }}>비동기 (편지 모드)</th>
                    <th style={{ padding: "10px 12px", textAlign: "left", color: C.damsodang, fontWeight: 600, width: "40%" }}>실시간 (채팅 모드)</th>
                  </tr>
                </thead>
                <tbody>
                  {namingSystem.dimensions.map((d, i) => (
                    <tr key={i} style={{ borderBottom: `1px solid ${C.border}` }}>
                      <td style={{ padding: "12px", color: C.ink, fontWeight: 600 }}>{d.icon} {d.dim}</td>
                      <td style={{ padding: "12px" }}>
                        <div style={{ fontWeight: 600, color: C.seosingak, marginBottom: "2px" }}>{d.async.name}</div>
                        <div style={{ fontSize: "11px", color: C.brown, lineHeight: 1.5 }}>{d.async.desc}</div>
                      </td>
                      <td style={{ padding: "12px" }}>
                        <div style={{ fontWeight: 600, color: C.damsodang, marginBottom: "2px" }}>{d.sync.name}</div>
                        <div style={{ fontSize: "11px", color: C.brown, lineHeight: 1.5 }}>{d.sync.desc}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>

            {/* App Space Map */}
            <Card style={{ marginBottom: "16px" }}>
              <div style={{ fontSize: "14px", fontWeight: 600, color: C.accent, marginBottom: "16px" }}>앱 내 공간 맵</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "10px" }}>
                {namingSystem.appMap.map((s, i) => {
                  const isSeosingak = s.name === "서신각";
                  const isDamsodang = s.name === "담소당";
                  const isMain = s.name === "글벗";
                  return (
                    <div key={i} style={{
                      padding: "14px",
                      background: isMain ? C.dark : isSeosingak ? "#0D1520" : isDamsodang ? "#FBF6EE" : "#F5F0E8",
                      borderRadius: "8px", border: `1px solid ${isMain ? C.gold + "40" : isSeosingak ? "#2A4060" : isDamsodang ? C.damsodang + "30" : C.border}`,
                    }}>
                      <div style={{ fontSize: "10px", color: isMain ? C.gold : isSeosingak ? "#8BA8C8" : isDamsodang ? C.damsodang : C.tan, fontWeight: 500, marginBottom: "2px" }}>{s.area}</div>
                      <div style={{ fontSize: "16px", fontWeight: 700, color: isMain ? C.gold : isSeosingak ? "#E8E0D0" : isDamsodang ? C.damsodang : C.ink, marginBottom: "4px" }}>{s.name}</div>
                      <div style={{ fontSize: "11px", color: isMain ? C.tan : isSeosingak ? "#6B8AAD" : isDamsodang ? C.brown : C.brown, lineHeight: 1.5 }}>{s.desc}</div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* UX Differentiation */}
            <Card style={{ overflowX: "auto" }}>
              <div style={{ fontSize: "14px", fontWeight: 600, color: C.accent, marginBottom: "16px" }}>모드별 UX 차별화 상세</div>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px", minWidth: "500px" }}>
                <thead>
                  <tr style={{ borderBottom: `2px solid ${C.border}` }}>
                    <th style={{ padding: "8px 10px", textAlign: "left", color: C.tan, fontWeight: 500 }}>UX 요소</th>
                    <th style={{ padding: "8px 10px", textAlign: "left", color: C.seosingak, fontWeight: 600 }}>서신각 (비동기)</th>
                    <th style={{ padding: "8px 10px", textAlign: "left", color: C.damsodang, fontWeight: 600 }}>담소당 (실시간)</th>
                  </tr>
                </thead>
                <tbody>
                  {namingSystem.uxDiff.map((row, i) => (
                    <tr key={i} style={{ borderBottom: `1px solid ${C.border}` }}>
                      <td style={{ padding: "10px", fontWeight: 600, color: C.ink }}>{row.aspect}</td>
                      <td style={{ padding: "10px", color: C.brown, lineHeight: 1.5 }}>{row.async}</td>
                      <td style={{ padding: "10px", color: C.brown, lineHeight: 1.5 }}>{row.sync}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        )}

        {/* ══════ OVERVIEW TAB ══════ */}
        {activeTab === "overview" && (
          <div>
            <SectionTitle sub="이중 모드 체계를 반영한 서비스 비전, 타겟 유저, 핵심 기능">프로젝트 개요</SectionTitle>
            <DarkCard style={{ marginBottom: "16px" }}>
              <div style={{ fontSize: "11px", color: C.gold, letterSpacing: "3px", marginBottom: "8px" }}>VISION</div>
              <div style={{ fontSize: "14px", lineHeight: 2, color: C.cream }}>
                역사적 인물의 실제 사료를 학습한 AI 페르소나와, 두 가지 방식으로 대화하는 서비스.
                <strong style={{ color: C.gold }}> 담소당</strong>에서는 실시간 필담으로 즉석 글담을 나누고,
                <strong style={{ color: "#8BA8C8" }}> 서신각</strong>에서는 먹물 서신으로 깊은 기별을 교환합니다.
              </div>
            </DarkCard>
            <Card style={{ marginBottom: "16px" }}>
              <div style={{ fontSize: "14px", fontWeight: 600, color: C.accent, marginBottom: "14px" }}>타겟 유저</div>
              {[
                { seg: "1차", who: "20-30대 인문학 관심 MZ세대", why: "역사 콘텐츠 소비 + AI 얼리어답터. 서신각의 느린 소통에 MZ 감성 소구." },
                { seg: "2차", who: "중·고등학교 교사 및 학생", why: "강학당 모드 — 역사·국어 교과 융합 수업 도구." },
                { seg: "3차", who: "문화기관·박물관", why: "전시 연계 인터랙티브 체험. 담소당 실시간 모드 현장 활용." },
              ].map((t, i) => (
                <div key={i} style={{ display: "flex", gap: "12px", padding: "10px 0", borderBottom: i < 2 ? `1px solid ${C.border}` : "none" }}>
                  <Badge color={[C.green, C.accent, C.blue][i]}>{t.seg} 타겟</Badge>
                  <div>
                    <div style={{ fontSize: "14px", fontWeight: 600, color: C.ink }}>{t.who}</div>
                    <div style={{ fontSize: "12px", color: C.brown, lineHeight: 1.6, marginTop: "2px" }}>{t.why}</div>
                  </div>
                </div>
              ))}
            </Card>
            <Card>
              <div style={{ fontSize: "14px", fontWeight: 600, color: C.accent, marginBottom: "14px" }}>핵심 기능 매트릭스</div>
              {[
                { name: "담소당 (실시간 필담)", desc: "인물과의 즉석 글담 — 실시간 스트리밍, 사료 토글 카드", phase: "MVP", mode: "담소당" },
                { name: "서신각 (먹물 서신)", desc: "하루 1통 비동기 편지 — 봉인 개봉, 한지 편지지, 참조 서찰", phase: "MVP", mode: "서신각" },
                { name: "사료 출처 시스템", desc: "담소당: 토글 카드 / 서신각: 참조 서찰 첨부", phase: "MVP", mode: "공통" },
                { name: "인연의 뜰 (서비스 시작점)", desc: "고민을 심으면 꽃이 피어나고, 향기를 따라 글벗이 매칭되는 진입 공간", phase: "MVP", mode: "공통" },
                { name: "논단 (시대 교차 토론)", desc: "두 인물의 토론 관전/참여", phase: "Phase 2", mode: "담소당" },
                { name: "강학당 (교육 B2B)", desc: "교사 설정 수업 세션, 학생 리포트", phase: "Phase 3", mode: "공통" },
              ].map((f, i) => (
                <div key={i} style={{ display: "flex", gap: "8px", padding: "10px 0", borderBottom: i < 5 ? `1px solid ${C.border}` : "none", alignItems: "flex-start", flexWrap: "wrap" }}>
                  <Badge color={f.phase === "MVP" ? C.green : f.phase === "Phase 2" ? C.accent : C.blue}>{f.phase}</Badge>
                  <Badge color={f.mode === "담소당" ? C.damsodang : f.mode === "서신각" ? C.seosingak : C.tan}>{f.mode}</Badge>
                  <div style={{ flex: 1, minWidth: "200px" }}>
                    <div style={{ fontSize: "14px", fontWeight: 600, color: C.ink }}>{f.name}</div>
                    <div style={{ fontSize: "12px", color: C.brown, lineHeight: 1.6, marginTop: "2px" }}>{f.desc}</div>
                  </div>
                </div>
              ))}
            </Card>
          </div>
        )}

        {/* ══════ ARCHITECTURE TAB ══════ */}
        {activeTab === "architecture" && (
          <div>
            <SectionTitle sub="6-레이어 아키텍처 — 담소당/서신각 모드별 컴포넌트 분기 표시">시스템 아키텍처</SectionTitle>
            <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap" }}>
              <Badge color={C.damsodang}>담소당 전용</Badge>
              <Badge color={C.seosingak}>서신각 전용</Badge>
              <Badge color={C.tan}>공통</Badge>
              <Badge color={C.accent}>Phase 2+</Badge>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {archLayers.map((layer, i) => (
                <div key={i}>
                  <div onClick={() => setExpandedArch(expandedArch === i ? null : i)} style={{
                    background: layer.color, color: C.cream, padding: "12px 18px", cursor: "pointer",
                    borderRadius: expandedArch === i ? "8px 8px 0 0" : "8px",
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ background: "rgba(255,255,255,0.15)", width: "26px", height: "26px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: 700 }}>{i + 1}</span>
                      <div>
                        <div style={{ fontSize: "13px", fontWeight: 600 }}>{layer.label}</div>
                        <div style={{ fontSize: "9px", opacity: 0.7 }}>{layer.layer} · {layer.components.length}개</div>
                      </div>
                    </div>
                    <span style={{ fontSize: "10px", opacity: 0.5, transform: expandedArch === i ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.2s" }}>▼</span>
                  </div>
                  {expandedArch === i && (
                    <div style={{ background: C.paper, border: `2px solid ${layer.color}`, borderTop: "none", borderRadius: "0 0 8px 8px", padding: "12px" }}>
                      {layer.components.map((comp, j) => (
                        <div key={j} style={{ padding: "8px 10px", borderBottom: j < layer.components.length - 1 ? `1px solid ${C.border}` : "none", display: "flex", gap: "8px", alignItems: "flex-start" }}>
                          <Badge color={comp.mode === "담소당" ? C.damsodang : comp.mode === "서신각" ? C.seosingak : comp.mode.startsWith("Phase") ? C.accent : C.tan}>
                            {comp.mode}
                          </Badge>
                          <div style={{ flex: 1 }}>
                            <code style={{ fontSize: "12px", fontWeight: 600, color: layer.color, fontFamily: "'Consolas', monospace" }}>{comp.name}</code>
                            <div style={{ fontSize: "11px", color: C.brown, marginTop: "2px", lineHeight: 1.5 }}>{comp.desc}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {i < archLayers.length - 1 && expandedArch !== i && (
                    <div style={{ textAlign: "center", color: C.tan, fontSize: "10px", lineHeight: "14px" }}>↓</div>
                  )}
                </div>
              ))}
            </div>
            <DarkCard style={{ marginTop: "16px" }}>
              <div style={{ fontSize: "11px", color: C.gold, letterSpacing: "2px", marginBottom: "10px" }}>핵심 기술 스택</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", fontSize: "11px", color: C.tan, lineHeight: 1.7 }}>
                {[
                  ["Frontend", "Flutter 3.x (Riverpod + GoRouter)"],
                  ["Backend", "FastAPI + WebSocket"],
                  ["LLM", "Claude Sonnet 4.5 (MVP) → Opus"],
                  ["Vector DB", "Pinecone Serverless"],
                  ["Embedding", "Ko-SBERT + text-embedding-3"],
                  ["DB", "PostgreSQL 16 + Redis"],
                  ["Storage", "AWS S3 + CloudFront"],
                  ["Auth/Push", "Firebase Auth + FCM"],
                  ["Scheduler", "APScheduler (서신각 답장)"],
                  ["CI/CD", "GitHub Actions + Docker + ECS"],
                ].map(([k, v], i) => (
                  <div key={i}><strong style={{ color: C.cream }}>{k}:</strong> {v}</div>
                ))}
              </div>
            </DarkCard>
          </div>
        )}

        {/* ══════ PROJECT STRUCTURE TAB ══════ */}
        {activeTab === "project" && (
          <div>
            <SectionTitle sub="담소당/서신각 모드 분리가 반영된 전체 디렉토리 구조">프로젝트 구조</SectionTitle>
            <Card>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                <div style={{ fontSize: "14px", fontWeight: 600, color: C.accent }}>글벗/ 전체 트리</div>
                <button onClick={() => setShowTree(!showTree)} style={{
                  background: C.accent, color: "#fff", border: "none", padding: "5px 12px",
                  borderRadius: "6px", cursor: "pointer", fontFamily: "'Noto Serif KR', serif", fontSize: "11px",
                }}>{showTree ? "접기" : "전체 펼치기"}</button>
              </div>
              {showTree ? (
                <pre style={{
                  fontSize: "10.5px", lineHeight: 1.5, color: C.brown,
                  fontFamily: "'Consolas', 'Courier New', monospace",
                  background: "#F5F0E8", padding: "16px", borderRadius: "8px",
                  overflowX: "auto", whiteSpace: "pre", margin: 0,
                }}>{projectTree}</pre>
              ) : (
                <div>
                  {[
                    { icon: "📱", name: "client/", desc: "Flutter — damsodang/, seosingak/ 피처 모듈 분리, 이중 테마", sub: "features/damsodang, features/seosingak, shared/animations" },
                    { icon: "🖥️", name: "server/", desc: "FastAPI — /damsodang/*, /seosingak/* API 네임스페이스 분리", sub: "api/v1/damsodang.py, seosingak.py, prompts/damsodang/, seosingak/" },
                    { icon: "🔬", name: "data-pipeline/", desc: "사료 수집·정제 — 서신적합도 태깅 포함", sub: "crawlers/, processors/, validators/" },
                    { icon: "🏗️", name: "infra/", desc: "Docker, Terraform, CI/CD, 서신각 스케줄러 크론", sub: "docker-compose, terraform/, github-actions/" },
                    { icon: "📄", name: "docs/", desc: "세계관 네이밍 체계서 + 모드별 프롬프트 가이드 분리", sub: "NAMING_SYSTEM.md, DAMSODANG_PROMPT.md, SEOSINGAK_PROMPT.md" },
                  ].map((dir, i) => (
                    <div key={i} onClick={() => setShowTree(true)} style={{
                      padding: "12px 14px", marginBottom: "6px", background: "#F5F0E8",
                      borderRadius: "8px", cursor: "pointer",
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "3px" }}>
                        <span style={{ fontSize: "16px" }}>{dir.icon}</span>
                        <code style={{ fontSize: "13px", fontWeight: 700, color: C.ink, fontFamily: "'Consolas', monospace" }}>{dir.name}</code>
                      </div>
                      <div style={{ fontSize: "11px", color: C.brown, lineHeight: 1.5, marginLeft: "28px" }}>{dir.desc}</div>
                      <div style={{ fontSize: "10px", color: C.tan, marginLeft: "28px", marginTop: "2px" }}>{dir.sub}</div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}

        {/* ══════ UI PROTOTYPE TAB ══════ */}
        {activeTab === "screens" && (
          <div>
            <SectionTitle sub="모드 선택 → 담소당(낮 테마) → 서신각(밤 테마) 5개 핵심 화면">UI 프로토타입</SectionTitle>
            <div style={{ display: "flex", gap: "5px", marginBottom: "20px", overflowX: "auto", paddingBottom: "4px" }}>
              {screens.map((s, i) => (
                <button key={i} onClick={() => setActiveScreen(i)} style={{
                  padding: "7px 12px", border: "none", flexShrink: 0, borderRadius: "16px",
                  cursor: "pointer", background: activeScreen === i ? C.dark : C.paper,
                  color: activeScreen === i ? C.gold : C.brown,
                  fontFamily: "'Noto Serif KR', serif", fontSize: "11px",
                  fontWeight: activeScreen === i ? 600 : 400, whiteSpace: "nowrap",
                }}>{s.name}</button>
              ))}
            </div>
            <Card style={{ marginBottom: "16px", padding: "14px 18px" }}>
              <div style={{ fontSize: "14px", fontWeight: 600, color: C.ink, marginBottom: "3px" }}>{screens[activeScreen].name}</div>
              <div style={{ fontSize: "12px", color: C.brown, lineHeight: 1.7 }}>{screens[activeScreen].desc}</div>
            </Card>
            <div style={{ display: "flex", justifyContent: "center" }}>
              {screens[activeScreen].render()}
            </div>
          </div>
        )}

        {/* ══════ ROADMAP + DOCS TAB ══════ */}
        {activeTab === "roadmap" && (
          <div>
            <SectionTitle sub="3단계 36주 로드맵 — 각 Phase별 개발 트랙 + 필요 산출물 통합">로드맵 + 산출물</SectionTitle>

            {/* Summary bar */}
            <div style={{ display: "flex", gap: "8px", marginBottom: "20px", overflowX: "auto" }}>
              {roadmapPhases.map((p, i) => (
                <div key={i} style={{
                  flex: 1, minWidth: "140px", padding: "12px 14px",
                  background: p.color, borderRadius: "8px", color: C.cream, textAlign: "center",
                }}>
                  <div style={{ fontSize: "12px", fontWeight: 700 }}>{p.phase.split("—")[0].trim()}</div>
                  <div style={{ fontSize: "10px", opacity: 0.8, marginTop: "2px" }}>{p.duration}</div>
                  <div style={{ fontSize: "10px", opacity: 0.6, marginTop: "2px" }}>
                    {p.tracks.length}트랙 · {p.docs.length}문서
                  </div>
                </div>
              ))}
            </div>

            {roadmapPhases.map((phase, pi) => (
              <div key={pi} style={{ marginBottom: "14px" }}>
                <div onClick={() => setExpandedPhase(expandedPhase === pi ? null : pi)} style={{
                  background: phase.color, color: C.cream, padding: "16px 20px", cursor: "pointer",
                  borderRadius: expandedPhase === pi ? "10px 10px 0 0" : "10px",
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                }}>
                  <div>
                    <div style={{ fontSize: "15px", fontWeight: 700 }}>{phase.phase}</div>
                    <div style={{ fontSize: "11px", opacity: 0.8, marginTop: "2px" }}>{phase.duration} · {phase.tracks.length}트랙 · 산출물 {phase.docs.length}건</div>
                  </div>
                  <span style={{ fontSize: "10px", opacity: 0.5, transform: expandedPhase === pi ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.2s" }}>▼</span>
                </div>

                {expandedPhase === pi && (
                  <div style={{ background: C.paper, border: `2px solid ${phase.color}`, borderTop: "none", borderRadius: "0 0 10px 10px", padding: "16px" }}>
                    {/* Goal */}
                    <div style={{
                      background: "#F5F0E8", padding: "10px 14px", borderRadius: "8px",
                      marginBottom: "16px", fontSize: "12px", color: C.brown, lineHeight: 1.7,
                      borderLeft: `3px solid ${phase.color}`,
                    }}>
                      <strong style={{ color: C.ink }}>목표:</strong> {phase.goal}
                    </div>

                    {/* Documents for this phase */}
                    <div style={{
                      marginBottom: "18px", padding: "14px 16px",
                      background: C.warmWhite, borderRadius: "8px",
                      border: `1px solid ${C.gold}30`,
                    }}>
                      <div style={{ fontSize: "12px", fontWeight: 600, color: C.gold, letterSpacing: "1px", marginBottom: "10px" }}>
                        📄 이 Phase 산출물 ({phase.docs.length}건)
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "6px" }}>
                        {phase.docs.map((doc, di) => (
                          <div key={di} style={{
                            display: "flex", alignItems: "center", gap: "8px",
                            padding: "6px 10px", background: "#F5F0E8", borderRadius: "6px",
                            fontSize: "11px",
                          }}>
                            <Badge color={doc.status === "필수" ? C.accent : C.tan}>{doc.status}</Badge>
                            <span style={{ color: C.ink, flex: 1 }}>{doc.name}</span>
                            <span style={{ color: C.tan, fontSize: "10px", flexShrink: 0 }}>{doc.due}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Development tracks */}
                    {phase.tracks.map((track, ti) => (
                      <div key={ti} style={{
                        marginBottom: ti < phase.tracks.length - 1 ? "14px" : 0,
                        paddingBottom: ti < phase.tracks.length - 1 ? "14px" : 0,
                        borderBottom: ti < phase.tracks.length - 1 ? `1px solid ${C.border}` : "none",
                      }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                          <span style={{ fontSize: "13px", fontWeight: 600, color: C.ink }}>{track.track}</span>
                          <span style={{ fontSize: "10px", color: phase.color, background: `${phase.color}15`, padding: "2px 8px", borderRadius: "8px" }}>{track.weeks}</span>
                        </div>
                        {track.tasks.map((task, tii) => (
                          <div key={tii} style={{ display: "flex", alignItems: "flex-start", gap: "6px", padding: "3px 0 3px 10px", fontSize: "11px", color: C.brown, lineHeight: 1.6 }}>
                            <span style={{ color: phase.color, fontSize: "7px", marginTop: "5px" }}>●</span>{task}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* KPI */}
            <DarkCard style={{ marginTop: "16px" }}>
              <div style={{ fontSize: "11px", color: C.gold, letterSpacing: "2px", marginBottom: "12px" }}>📊 성공 지표 (KPI)</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                {[
                  { label: "담소당 응답 적합률", target: "≥ 85%" },
                  { label: "서신각 서신 톤 적합률", target: "≥ 90%" },
                  { label: "모드 전환 직관성 (테스트)", target: "≥ 4.0/5.0" },
                  { label: "사료 근거 응답 비율", target: "≥ 90%" },
                  { label: "서신각 재방문율 (7일)", target: "≥ 40%" },
                  { label: "환각 발생률", target: "≤ 5%" },
                  { label: "Phase 2 DAU", target: "≥ 1,000명" },
                  { label: "전체 산출물 완료율", target: "100%" },
                ].map((kpi, i) => (
                  <div key={i} style={{ background: "rgba(255,255,255,0.05)", padding: "10px 12px", borderRadius: "8px" }}>
                    <div style={{ fontSize: "10px", color: C.tan, marginBottom: "3px" }}>{kpi.label}</div>
                    <div style={{ fontSize: "16px", fontWeight: 700, color: C.cream }}>{kpi.target}</div>
                  </div>
                ))}
              </div>
            </DarkCard>
          </div>
        )}

        {/* ══════ EXECUTION CHECKLIST TAB ══════ */}
        {activeTab === "checklist" && (
          <div>
            <SectionTitle sub="착수 전부터 Phase 3까지 — 담당자·우선순위별 전체 실행 체크리스트">실행 체크리스트</SectionTitle>

            {/* Stats summary */}
            <div style={{
              display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px", marginBottom: "20px",
            }}>
              {(() => {
                const allItems = checklistData.flatMap(p => p.categories.flatMap(c => c.items));
                const critical = allItems.filter(i => i.critical).length;
                const owners = [...new Set(allItems.map(i => i.owner))];
                return [
                  { label: "전체 태스크", value: allItems.length, color: C.dark },
                  { label: "필수(Critical)", value: critical, color: "#C0392B" },
                  { label: "권장(Nice-to-have)", value: allItems.length - critical, color: C.tan },
                  { label: "담당 역할군", value: owners.length, color: C.blue },
                ].map((s, i) => (
                  <div key={i} style={{
                    padding: "14px 10px", background: s.color, borderRadius: "8px",
                    textAlign: "center", color: C.cream,
                  }}>
                    <div style={{ fontSize: "22px", fontWeight: 900 }}>{s.value}</div>
                    <div style={{ fontSize: "10px", opacity: 0.8, marginTop: "2px" }}>{s.label}</div>
                  </div>
                ));
              })()}
            </div>

            {checklistData.map((phase, pi) => (
              <div key={pi} style={{ marginBottom: "14px" }}>
                <div onClick={() => setExpandedCheck(expandedCheck === pi ? null : pi)} style={{
                  background: phase.color, color: C.cream, padding: "14px 20px", cursor: "pointer",
                  borderRadius: expandedCheck === pi ? "10px 10px 0 0" : "10px",
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                }}>
                  <div>
                    <div style={{ fontSize: "15px", fontWeight: 700 }}>{phase.phase}</div>
                    <div style={{ fontSize: "11px", opacity: 0.8, marginTop: "2px" }}>
                      {phase.weeks} · {phase.categories.reduce((a, c) => a + c.items.length, 0)}개 태스크
                    </div>
                  </div>
                  <span style={{ fontSize: "10px", opacity: 0.5, transform: expandedCheck === pi ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.2s" }}>▼</span>
                </div>

                {expandedCheck === pi && (
                  <div style={{ background: C.paper, border: `2px solid ${phase.color}`, borderTop: "none", borderRadius: "0 0 10px 10px", padding: "16px" }}>
                    {phase.categories.map((cat, ci) => (
                      <div key={ci} style={{
                        marginBottom: ci < phase.categories.length - 1 ? "18px" : 0,
                      }}>
                        <div style={{
                          fontSize: "13px", fontWeight: 600, color: phase.color,
                          marginBottom: "10px", paddingBottom: "6px",
                          borderBottom: `2px solid ${phase.color}25`,
                        }}>{cat.cat}</div>
                        {cat.items.map((item, ii) => (
                          <div key={ii} style={{
                            display: "flex", alignItems: "flex-start", gap: "8px",
                            padding: "8px 10px",
                            background: ii % 2 === 0 ? "#F5F0E8" : "transparent",
                            borderRadius: "6px",
                          }}>
                            {/* Checkbox visual */}
                            <div style={{
                              width: "18px", height: "18px", borderRadius: "4px",
                              border: item.critical ? `2px solid #C0392B` : `1px solid ${C.border}`,
                              flexShrink: 0, marginTop: "1px",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              background: item.critical ? "#C0392B10" : "transparent",
                            }}>
                              {item.critical && <span style={{ fontSize: "8px", color: "#C0392B", fontWeight: 900 }}>!</span>}
                            </div>
                            {/* Task */}
                            <div style={{ flex: 1, fontSize: "12px", color: C.ink, lineHeight: 1.6 }}>
                              {item.task}
                            </div>
                            {/* Owner badge */}
                            <span style={{
                              fontSize: "10px", color: C.brown, flexShrink: 0,
                              background: "#E8DFD0", padding: "2px 8px", borderRadius: "8px",
                              whiteSpace: "nowrap",
                            }}>{item.owner}</span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Legend */}
            <Card style={{ marginTop: "16px" }}>
              <div style={{ fontSize: "13px", fontWeight: 600, color: C.accent, marginBottom: "10px" }}>범례</div>
              <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", fontSize: "12px", color: C.brown }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <div style={{ width: "16px", height: "16px", borderRadius: "3px", border: "2px solid #C0392B", background: "#C0392B10", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ fontSize: "7px", color: "#C0392B", fontWeight: 900 }}>!</span>
                  </div>
                  필수 (Critical) — 미완료 시 다음 단계 진행 불가
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <div style={{ width: "16px", height: "16px", borderRadius: "3px", border: `1px solid ${C.border}` }} />
                  권장 (Nice-to-have) — 서비스 품질 향상에 기여
                </div>
              </div>
            </Card>

            {/* Per-role summary */}
            <DarkCard style={{ marginTop: "14px" }}>
              <div style={{ fontSize: "11px", color: C.gold, letterSpacing: "2px", marginBottom: "12px" }}>👥 역할별 태스크 요약</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "8px" }}>
                {(() => {
                  const allItems = checklistData.flatMap(p => p.categories.flatMap(c => c.items));
                  const ownerMap = {};
                  allItems.forEach(item => {
                    item.owner.split("/").forEach(o => {
                      const key = o.trim();
                      if (!ownerMap[key]) ownerMap[key] = { total: 0, critical: 0 };
                      ownerMap[key].total++;
                      if (item.critical) ownerMap[key].critical++;
                    });
                  });
                  return Object.entries(ownerMap).sort((a,b) => b[1].total - a[1].total).map(([owner, counts], i) => (
                    <div key={i} style={{ background: "rgba(255,255,255,0.05)", padding: "10px 12px", borderRadius: "8px" }}>
                      <div style={{ fontSize: "13px", fontWeight: 600, color: C.cream }}>{owner}</div>
                      <div style={{ fontSize: "10px", color: C.tan, marginTop: "3px" }}>
                        전체 {counts.total}건 · 필수 {counts.critical}건
                      </div>
                    </div>
                  ));
                })()}
              </div>
            </DarkCard>
          </div>
        )}

      </div>
    </div>
  );
}
