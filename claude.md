
# CLAUDE.md — 글벗 프로젝트 컨텍스트

> 이 파일은 AI 코딩 도구(Cursor, Claude Code, Copilot)가 프로젝트를 이해하기 위한 마스터 컨텍스트 파일입니다.
> 코드 생성, 리뷰, 리팩토링 시 반드시 이 파일을 참조하세요.

---

## 프로젝트 정체성

**글벗(Geulbeot)** — 한국 역사 사료 기반 RAG 페르소나 챗봇 서비스

핵심 가치: 조선왕조실록, 난중일기 등 실제 사료를 학습한 AI 역사 인물과 **두 가지 모드**로 대화한다.

| 모드 | 이름 | 특성 | 기술 |
|------|------|------|------|
| 실시간 | **담소당 (談笑堂)** | 낮, 대청마루, 자연체, 즉석 글담 | WebSocket 스트리밍 |
| 비동기 | **서신각 (書信閣)** | 밤, 정자, 격식체, 먹물 서신 | REST + 크론 스케줄러 |

이 이중 모드 체계가 프로젝트의 **모든 설계 결정의 근간**이다.

---

## 기술 스택

| 영역 | 기술 | 버전 |
|------|------|------|
| Frontend | Flutter (Riverpod + GoRouter) | 3.x |
| Backend | FastAPI + WebSocket | 0.110+ |
| LLM | Claude API (Anthropic) | Sonnet 4.5 |
| Vector DB | Pinecone Serverless | — |
| Embedding | Ko-SBERT + text-embedding-3 | — |
| DB | PostgreSQL | 16 |
| Cache | Redis | 7 |
| Storage | AWS S3 | — |
| Auth/Push | Firebase Auth + FCM | — |
| Scheduler | APScheduler | — |
| CI/CD | GitHub Actions + Docker | — |

---

## 디렉토리 구조

```
글벗/
├── client/                    # Flutter 앱
│   └── lib/
│       ├── app/
│       │   ├── router.dart
│       │   └── theme/
│       │       ├── geulbeot_theme.dart
│       │       ├── damsodang_theme.dart     # ☀️ 적갈색+크림 (낮)
│       │       └── seosingak_theme.dart     # 🌙 남색+금색 (밤)
│       ├── features/
│       │   ├── inyeon_tteul/               # 인연의 뜰 (매칭)
│       │   ├── onboarding/                  # 인연의 문
│       │   ├── character_select/
│       │   ├── damsodang/                   # 담소당 (실시간)
│       │   ├── seosingak/                   # 서신각 (비동기)
│       │   ├── sayurok/                     # 사유록 (기록)
│       │   └── nondan/                      # 논단 (토론, Phase 2)
│       ├── core/
│       │   ├── network/
│       │   ├── models/
│       │   └── services/
│       └── shared/
│           ├── widgets/
│           └── animations/
│
├── server/                    # FastAPI 백엔드
│   └── app/
│       ├── main.py
│       ├── config.py
│       ├── api/v1/
│       │   ├── damsodang.py
│       │   ├── seosingak.py
│       │   ├── inyeon.py
│       │   ├── character.py
│       │   └── auth.py
│       ├── api/websocket/
│       │   └── damsodang_ws.py
│       ├── services/
│       │   ├── persona_engine.py
│       │   ├── rag_pipeline.py
│       │   ├── damsodang_prompt.py
│       │   ├── seosingak_prompt.py
│       │   ├── tone_adapter.py
│       │   ├── letter_composer.py
│       │   ├── letter_scheduler.py
│       │   ├── source_tracker.py
│       │   ├── hallucination_filter.py
│       │   └── character_matcher.py
│       ├── models/
│       ├── db/
│       └── middleware/
│   ├── prompts/
│   │   ├── damsodang/           # 인물별 담소당 프롬프트
│   │   └── seosingak/           # 인물별 서신각 프롬프트
│   └── tests/
│
├── data-pipeline/             # 사료 수집·정제
│   ├── crawlers/
│   ├── processors/
│   └── validators/
│
├── infra/
│   ├── docker-compose.yml
│   └── github-actions/
│
└── docs/
    ├── PRD.md
    ├── dashboard.html          # PM 대시보드 (브라우저로 열기)
    ├── devlog.html             # 연구 개발일지
    └── image-prompts.md        # 이미지 생성 프롬프트
```

---

## 네이밍 컨벤션

### 절대 규칙

1. **담소당/서신각 프리픽스**: 모드 특화 코드는 반드시 프리픽스를 붙인다.
   - `damsodang_chat_screen.dart`, `seosingak_inbox_screen.dart`
   - `damsodang_prompt.py`, `seosingak_prompt.py`
   - `/api/v1/damsodang.py`, `/api/v1/seosingak.py`

2. **세계관 용어 사용**: 코드에서도 세계관 용어를 그대로 쓴다.
   - ❌ `chat_message` → ✅ `pildam_message` (필담)
   - ❌ `letter` → ✅ `meokmul_letter` (먹물 서신)
   - ❌ `bookmark` → ✅ `sayurok_entry` (사유록)
   - ❌ `matching` → ✅ `inyeon_match` (인연 매칭)
   - ❌ `send_letter` → ✅ `gibyeol_send` (기별 올리기)
   - ❌ `source_card` → ✅ `chamjo_seochal` (참조 서찰)

3. **API 네임스페이스**: 모드별로 완전히 분리한다.
   - `/damsodang/*` — 담소당 전용
   - `/seosingak/*` — 서신각 전용
   - `/inyeon/*` — 인연의 뜰
   - `/character/*` — 인물 공통

### 파일명 규칙

| 영역 | 규칙 | 예시 |
|------|------|------|
| Flutter 화면 | `{기능}_{세부}_screen.dart` | `damsodang_chat_screen.dart` |
| Flutter 위젯 | `{세부}.dart` | `pildam_bubble.dart` |
| Flutter Provider | `{기능}_provider.dart` | `damsodang_provider.dart` |
| Flutter 모델 | `{개체}.dart` | `pildam_message.dart` |
| FastAPI 라우터 | `{기능}.py` | `damsodang.py` |
| FastAPI 서비스 | `{기능}_{역할}.py` | `tone_adapter.py` |
| 프롬프트 | `{인물}_{모드}.yaml` | `sejong_damsodang.yaml` |

### 커밋 메시지 (Gitmoji 한국어)

```
🎉 init: 프로젝트 초기 셋업
✨ feat: 새 기능 추가
🐛 fix: 버그 수정
♻️ refactor: 리팩토링
💄 style: UI/스타일 변경
📝 docs: 문서 추가/수정
🔧 config: 설정 변경
✅ test: 테스트 추가/수정
🗃️ db: DB 스키마 변경
🔀 merge: 브랜치 병합
```

예시: `✨ feat(담소당): pildam_bubble 말풍선 위젯 구현`

---

## 아키텍처 규칙

### AI 엔진 흐름 (핵심)

```
사용자 입력
    │
    ├── QueryAnalyzer ← 의도·감정 분석
    │
    ├── SaryoRetriever ← Pinecone 벡터 검색
    │       ├── 담소당: Top-5 광범위 (빠른 응답)
    │       └── 서신각: Top-3 정밀 (깊은 사유) + 서신적합도 가중
    │
    ├── [분기] PromptAssembler
    │       ├── DamsodangPromptAssembler → 자연체
    │       └── SeosingakPromptAssembler → 격식체
    │
    ├── ToneAdapter ← 모드별 어투 전환
    │
    ├── LLMGateway (Claude API)
    │       ├── 담소당: stream=True
    │       └── 서신각: stream=False (배치)
    │
    ├── HallucinationFilter ← 사료 미근거 차단
    ├── SourceTracker ← 사료 출처 추출
    │
    └── [서신각만] LetterComposer ← 인사→본문→맺음
```

### 서신각 상태 머신

```
draft → sent → queued → generating → sealed → opened → replied
```

- `sent`: 사용자가 기별을 올린 시점
- `queued`: 답장 생성 큐에 진입
- `generating`: LLM이 답장 생성 중
- `sealed`: 답장 완료, 봉인 상태
- `opened`: 사용자가 봉인을 열어봄
- `replied`: 사용자가 이 서신에 답장함

### DB 테이블 (핵심)

```sql
-- 담소당과 서신각은 반드시 별도 테이블
damsodang_messages (id, user_id, character_id, session_id, role, content, saryo_sources_json, created_at)
seosingak_letters  (id, user_id, character_id, direction, status, content, saryo_sources_json, letter_structure_json, composed_at, delivered_at, opened_at)
inyeon_matches     (id, user_id, worry_text, matched_character_id, match_score, match_reason_json, selected_mode, created_at)
sayurok_entries    (id, user_id, source_type, source_id, memo, tags_json, created_at)
```

---

## 안티 패턴 (하면 안 되는 것)

### UI/UX

- ❌ **다크 모드를 기본값으로 설정하지 말 것.** 담소당은 라이트(낮), 서신각은 다크(밤). 시스템 다크모드와는 별개로 모드에 따라 자동 전환.
- ❌ **두 모드의 UI를 통합하지 말 것.** 담소당과 서신각은 완전히 다른 테마, 다른 위젯, 다른 분위기여야 한다.
- ❌ **현대적 UI 컴포넌트를 그대로 쓰지 말 것.** Material Design 기본 버튼, 카드 등을 한국 전통 미학으로 커스텀해야 한다.
- ❌ **영어 UI 텍스트 금지.** 모든 UI 텍스트는 한국어. 버튼 라벨, 안내 문구 등 전부.

### 서버

- ❌ **담소당/서신각 API를 합치지 말 것.** `/chat`으로 통합하면 안 됨. 반드시 `/damsodang/*`, `/seosingak/*` 분리.
- ❌ **서신각 응답을 즉시 반환하지 말 것.** 반드시 12시간+ 지연. letter_scheduler를 통해야 한다.
- ❌ **사료 출처 없이 응답하지 말 것.** 모든 AI 응답에 `saryo_sources_json` 필수.
- ❌ **단일 프롬프트로 두 모드를 처리하지 말 것.** DamsodangPromptAssembler와 SeosingakPromptAssembler는 반드시 별도.

### 데이터

- ❌ **사료 없이 페르소나 응답을 생성하지 말 것.** RAG 검색 결과 없으면 "이에 대한 기록이 남아 있지 않사옵니다" 류의 거절 응답.
- ❌ **한문 원문 없이 현대어만 저장하지 말 것.** 반드시 원문+현대어 병렬 저장.

---

## 테마 색상

### 담소당 (☀️ 낮)

```dart
// damsodang_theme.dart
static const primary = Color(0xFF6B3A2A);     // 적갈색
static const background = Color(0xFFFBF6EE);  // 따뜻한 크림
static const surface = Color(0xFFF5F0E8);
static const onPrimary = Color(0xFFFFFFFF);
static const textPrimary = Color(0xFF1C1710);  // 먹색
static const textSecondary = Color(0xFF6B4D30);
static const accent = Color(0xFFC9A84C);       // 금색 공통
```

### 서신각 (🌙 밤)

```dart
// seosingak_theme.dart
static const primary = Color(0xFF1A3A5C);      // 남색
static const background = Color(0xFF0D1520);   // 깊은 밤
static const surface = Color(0xFF1A2A3C);
static const onPrimary = Color(0xFFE8E0D0);
static const textPrimary = Color(0xFFE8E0D0);  // 밝은 크림
static const textSecondary = Color(0xFF8BA8C8);
static const accent = Color(0xFFC9A84C);       // 금색 공통
```

### 인물별 색상

```dart
static const sejong = Color(0xFF2D5016);       // 녹색
static const yiSunSin = Color(0xFF1A3A5C);     // 남색
static const heoNanseolheon = Color(0xFF7B3F6B);// 자색
static const yuGwanSun = Color(0xFF8B1A1A);    // 적색
```

---

## 인물 페르소나 요약

### 세종대왕 (世宗)
- **사료**: 조선왕조실록 세종 편
- **담소당 어투**: "허허, 그 마음을 어찌 모르겠소", "~하였소", "~이오"
- **서신각 어투**: "그대의 기별을 받고 밤새 사유하였사옵니다", "~하였사옵니다"
- **핵심 주제**: 한글 창제, 백성 사랑, 혁신과 반대 극복, 학문

### 이순신 (李舜臣)
- **사료**: 난중일기
- **담소당 어투**: "옳다고 믿는 바를 행하시오", "~하시오", "~하였소"
- **서신각 어투**: "진중에서 깊이 생각하였소이다", "~하였사옵니다"
- **핵심 주제**: 리더십, 고난 극복, 충성과 의리, 전략

---

## 연구 연계 (석사 논문)

이 프로젝트는 석사 논문 연구와 병행된다. 개발 중 다음 데이터를 반드시 수집한다:

| 개발 단계 | 수집 데이터 | 논문 RQ |
|-----------|------------|---------|
| 사료 파이프라인 | 청킹 전략별 검색 성능 로그 | RQ1 |
| 프롬프트 개발 | 2인물×2모드 응답 400건 | RQ2 |
| QA/필터 | 환각 발생률, 필터 성능 | RQ3 |

**개발일지 필수 기록**: `docs/devlog.html`에 모든 의사결정 근거, 실험 조건, 정량 결과 기록.

---

## 개발 환경 셋업

```bash
# 1. 리포 클론
git clone https://github.com/{user}/geulbeot.git && cd geulbeot

# 2. 서버 환경
cd server
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # API 키 설정

# 3. 클라이언트 환경
cd ../client
flutter pub get

# 4. 인프라
cd ../infra
docker-compose up -d  # PostgreSQL + Redis

# 5. 실행
cd ../server && uvicorn app.main:app --reload --port 8000
cd ../client && flutter run
```

### 환경변수 (.env)

```
ANTHROPIC_API_KEY=sk-ant-...
PINECONE_API_KEY=...
PINECONE_INDEX=geulbeot-saryo
DATABASE_URL=postgresql://geulbeot:password@localhost:5432/geulbeot
REDIS_URL=redis://localhost:6379
FIREBASE_CREDENTIALS_PATH=./firebase-credentials.json
```

---

## 현재 Phase

**Phase 1 — MVP (8주)**
- 인물: 세종대왕, 이순신 (2인)
- 기능: 인연의 뜰 + 담소당 + 서신각 + 사유록
- 사료: 약 400건 (세종 200 + 이순신 200)

---

## 🧵 Git Commit Convention

### 형식

```
<이모지> <타입>(<스코프>): <한국어 요약>

<본문>

<푸터>
```

### 타입 & 이모지 매핑

| 이모지 | 타입       | 설명                            |
|--------|------------|---------------------------------|
| ✨     | feat       | 새로운 기능 추가                |
| 🐛     | fix        | 버그 수정                       |
| 💡     | chore      | 주석, 포맷 등 자잘한 수정       |
| 📝     | docs       | 문서 수정                       |
| 🚚     | build      | 빌드/패키지 관련 수정           |
| ✅     | test       | 테스트 코드 추가/수정           |
| ♻️     | refactor   | 기능 변화 없는 리팩터링         |
| 🚑     | hotfix     | 긴급 수정                       |
| ⚙️     | ci         | CI/CD 변경                      |
| 🔧     | config     | 설정 파일 수정                  |
| 🗑️     | remove     | 불필요 파일/코드 삭제           |
| 🔒     | security   | 보안 관련 수정                  |
| 🚀     | deploy     | 배포 관련 커밋                  |
| 🧩     | style      | 코드 스타일 변경                |
| 🎨     | ui         | UI/템플릿/CSS 변경              |
| 🔄     | sync       | 코드/데이터 동기화              |
| 🔥     | clean      | 코드/로그 정리                  |
| 🧠     | perf       | 성능 개선                       |

### 규칙

- 제목은 **한국어**, 50자 이내, 마침표 없음
- 본문 각 줄 72자 이내, 변경 이유 서술
- 하나의 커밋 = 하나의 타입
- 이모지 **필수** (생략 금지)
- Breaking Change → 푸터에 `BREAKING CHANGE:` 명시
- 이슈 연결 → `Fixes #N` 또는 `Refs #N`

### 예시

```
✨ feat(products): 상품 상세페이지 추가

- Bootstrap 기반 product_detail.html 추가
- views.py에서 Product 더미데이터 연결

Fixes #12
```

---

## 📌 Claude에게 요청할 때

커밋 메시지 작성을 요청할 경우, Claude는 위 컨벤션에 따라 메시지를 생성합니다.

프롬프트 예시:
> "변경된 내용을 보고 CLAUDE.md 커밋 컨벤션에 맞게 커밋 메시지 작성해줘."