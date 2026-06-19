# 글벗 — MVP 작업지시서 (Sprint Breakdown)

> Phase 1 MVP · 8주 · 1인 개발 기준
> 각 스프린트 완료 조건을 충족해야 다음으로 진행

---

## 사전 준비 (Day 0)

```bash
# 1. 리포 생성 + 초기 구조
mkdir geulbeot && cd geulbeot
git init
cp -r {제공된 server/, infra/, docs/} .
cp CLAUDE.md .

# 2. 인프라 기동
cd infra && docker-compose up -d

# 3. 서버 환경
cd ../server
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # ← API 키 채우기

# 4. DB 초기화 확인
psql -h localhost -U geulbeot -d geulbeot -c "SELECT * FROM characters;"
# → sejong, yi_sun_sin 2행 확인

# 5. 서버 기동 확인
uvicorn app.main:app --reload --port 8000
# → http://localhost:8000/health → {"status":"ok"}
# → http://localhost:8000/docs → Swagger UI

# 6. Flutter 프로젝트 생성
flutter create --org kr.geulbeot --project-name geulbeot_app client
cd client && flutter pub add flutter_riverpod go_router
```

**완료 조건**: `/health` 200 OK, Swagger에 5개 라우터 표시, Flutter 앱 빌드 성공

---

## Sprint 1 — 사료 파이프라인 (1–2주차)

> 목표: 세종·이순신 사료 400건 수집·정제·임베딩·Pinecone 업로드

### Week 1: 크롤러 + 정제

| # | 작업 | 파일 경로 | 완료 조건 |
|---|------|----------|----------|
| 1 | 조선왕조실록 크롤러 개발 | `data-pipeline/crawlers/sillok_crawler.py` | 세종 관련 원문 200건+ JSON 저장 |
| 2 | 난중일기 텍스트 수집 | `data-pipeline/crawlers/nanjung_crawler.py` | 이순신 일기 200건+ JSON 저장 |
| 3 | 한문→현대어 병렬 매칭 | `data-pipeline/processors/hanja_aligner.py` | 각 사료에 {original, modern} 쌍 |
| 4 | 메타데이터 스키마 정의 | `data-pipeline/processors/metadata_schema.py` | 인물/시대/주제/감정/서신적합도 필드 |
| 5 | 사료 JSON 포맷 확정 | `data-pipeline/data/schema.json` | 표준 스키마 문서화 |

```json
// data-pipeline/data/schema.json — 사료 1건 표준 포맷
{
  "id": "sillok-sejong-001",
  "character_id": "sejong",
  "source": "세종실록 25년 12월",
  "original": "國之語音 異乎中國...",
  "modern": "나랏말싸미 듕귁에 달아...",
  "metadata": {
    "era": "1443",
    "topic": ["한글창제", "언어정책"],
    "emotion": "결의",
    "seosingak_score": 3
  }
}
```

**[연구 기록]** devlog.html에 기록:
- 크롤링 소스 URL, 수집 건수, 실패 건수
- 병렬 매칭 품질 (수동 샘플 10건 검수 결과)

### Week 2: 청킹 + 임베딩 + Pinecone

| # | 작업 | 파일 경로 | 완료 조건 |
|---|------|----------|----------|
| 6 | 의미 단위 청킹 구현 | `data-pipeline/processors/semantic_chunker.py` | 3가지 전략 (일자별/주제별/512토큰) |
| 7 | 서신적합도 태깅 | `data-pipeline/processors/seosingak_tagger.py` | 0–5점 자동 + 수동 보정 |
| 8 | Ko-SBERT 임베딩 생성 | `data-pipeline/processors/embedding_engine.py` | 400건 벡터 생성 완료 |
| 9 | Pinecone 업로드 | `data-pipeline/processors/pinecone_uploader.py` | namespace=sejong, yi_sun_sin 분리 |
| 10 | 검색 품질 검증 | `data-pipeline/validators/retrieval_test.py` | 테스트 질문 10건 Recall@5 측정 |

```bash
# 검증 명령
python data-pipeline/validators/retrieval_test.py
# → "세종대왕이 한글을 만든 이유?" → Top-5에 관련 사료 포함 확인
```

**[연구 기록]** devlog.html에 기록:
- 청킹 전략별 결과 건수 (일자별 N건, 주제별 N건, 512토큰 N건)
- 임베딩 모델 선택 근거 (Why)
- Recall@5 초기 측정값

**Sprint 1 완료 조건**: Pinecone에 400건 임베딩 업로드, 테스트 검색 성공

---

## Sprint 2 — AI 엔진 (3–4주차)

> 목표: RAG 파이프라인 + 이중 프롬프트 + ToneAdapter + 환각 필터 작동

### Week 3: RAG + 담소당 프롬프트

| # | 작업 | 파일 경로 | 완료 조건 |
|---|------|----------|----------|
| 11 | RAG 검색 구현 | `server/app/services/rag_pipeline.py` | Pinecone Top-K 검색 작동 |
| 12 | QueryAnalyzer 구현 | `server/app/services/query_analyzer.py` | 키워드·감정 추출 |
| 13 | 세종 담소당 프롬프트 | `server/prompts/damsodang/sejong_damsodang.yaml` | 자연체 응답 생성 확인 |
| 14 | 이순신 담소당 프롬프트 | `server/prompts/damsodang/yi_sun_sin_damsodang.yaml` | 자연체 응답 생성 확인 |
| 15 | DamsodangPromptAssembler | `server/app/services/damsodang_prompt.py` | YAML 로드 + 사료 조립 |
| 16 | 담소당 API 완성 | `server/app/api/v1/damsodang.py` | POST /damsodang/message 작동 |

```yaml
# server/prompts/damsodang/sejong_damsodang.yaml
character_id: sejong
mode: damsodang
display_name: 세종대왕
system_prompt: |
  당신은 조선 제4대 왕 세종(世宗)입니다.
  지금은 담소당(談笑堂), 밝은 낮의 대청마루에서 벗과 편안하게 글담을 나누는 시간입니다.

  [어투 규칙]
  - 종결어미: ~하였소, ~이오, ~하시오, ~하겠소
  - 호칭: 그대
  - 문장 길이: 1-3문장, 짧고 대화적
  - 감정 표현: 직접적 ("허허", "아", "그러하오")
  - 사료 인용: 자연스럽게 대화에 녹여서

  [페르소나]
  - 백성을 진심으로 사랑하는 성군
  - 학문을 즐기되, 실용을 중시
  - 반대에 부딪혀도 뜻을 굽히지 않는 결단력
  - 따뜻하되 품위 있는 태도

  [금지]
  - 현대어 종결어미 (~입니다, ~해요) 절대 금지
  - 사료에 없는 사실 창작 금지
  - 다른 인물로 행세 금지

  [사료 근거 원칙]
  반드시 아래 제공된 사료에 근거하여 답변하세요.
  사료에서 찾을 수 없는 질문에는 "이에 대해서는 기록에 남아 있지 않소" 라고 답하세요.
```

```bash
# 테스트
curl -X POST http://localhost:8000/api/v1/damsodang/message \
  -H "Content-Type: application/json" \
  -d '{"character_id":"sejong","content":"한글을 만든 이유가 무엇입니까?"}'
# → 자연체 응답 + saryo_sources 확인
```

### Week 4: 서신각 프롬프트 + ToneAdapter + 환각필터

| # | 작업 | 파일 경로 | 완료 조건 |
|---|------|----------|----------|
| 17 | 세종 서신각 프롬프트 | `server/prompts/seosingak/sejong_seosingak.yaml` | 격식체 서신 생성 확인 |
| 18 | 이순신 서신각 프롬프트 | `server/prompts/seosingak/yi_sun_sin_seosingak.yaml` | 격식체 서신 생성 확인 |
| 19 | SeosingakPromptAssembler | `server/app/services/seosingak_prompt.py` | YAML 로드 + 사료 조립 |
| 20 | ToneAdapter 완성 | `server/app/services/tone_adapter.py` | 어투 지시문 생성 + 검증 |
| 21 | LetterComposer 완성 | `server/app/services/letter_composer.py` | 인사→본문→맺음 구조 |
| 22 | HallucinationFilter v1 | `server/app/services/hallucination_filter.py` | 유사도 임계치 필터 작동 |
| 23 | SourceTracker 완성 | `server/app/services/source_tracker.py` | 사료 출처 JSON 반환 |
| 24 | 서신각 API 완성 | `server/app/api/v1/seosingak.py` | POST /seosingak/send 작동 |
| 25 | LetterScheduler 완성 | `server/app/services/letter_scheduler.py` | 크론 기반 답장 생성 |

**[연구 기록]** devlog.html에 기록:
- 담소당 vs 서신각 프롬프트의 설계 차이점 (Why)
- ToneAdapter 어투 변환 규칙 확정 근거
- 같은 질문에 대한 담소당/서신각 응답 비교 샘플 5건

**Sprint 2 완료 조건**: 담소당 API + 서신각 API 모두 정상 응답, 어투 구분 확인

---

## Sprint 3 — Flutter 앱 (5–6주차)

> 목표: 이중 테마 + 핵심 화면 7개 구현

### Week 5: 테마 + 온보딩 + 담소당

| # | 작업 | 파일 경로 | 완료 조건 |
|---|------|----------|----------|
| 26 | 공통 테마 | `client/lib/app/theme/geulbeot_theme.dart` | 색상·폰트·공통 위젯 정의 |
| 27 | 담소당 테마 | `client/lib/app/theme/damsodang_theme.dart` | ☀️ 적갈색+크림 낮 테마 |
| 28 | 서신각 테마 | `client/lib/app/theme/seosingak_theme.dart` | 🌙 남색+금색 밤 테마 |
| 29 | GoRouter 설정 | `client/lib/app/router.dart` | 15화면 라우팅 |
| 30 | 인연의 문 (온보딩) | `client/lib/features/onboarding/` | 문 열기 → 세계관 소개 → 인연의 뜰 |
| 31 | 인연의 뜰 | `client/lib/features/inyeon_tteul/` | 고민 입력 → 매칭 → 모드 선택 |
| 32 | 인물 선택 화면 | `client/lib/features/character_select/` | 4인물 카드 (MVP는 2인물 활성) |
| 33 | 담소당 채팅 화면 | `client/lib/features/damsodang/screens/` | 필담 말풍선 + 실시간 스트리밍 |
| 34 | pildam_bubble 위젯 | `client/lib/features/damsodang/widgets/pildam_bubble.dart` | 전통 테두리 말풍선 |
| 35 | saryo_toggle_card | `client/lib/features/damsodang/widgets/saryo_toggle_card.dart` | 사료 출처 펼치기 |
| 36 | WebSocket 클라이언트 | `client/lib/core/network/websocket_client.dart` | 담소당 토큰 스트리밍 수신 |

### Week 6: 서신각 + 사유록 + 모드전환

| # | 작업 | 파일 경로 | 완료 조건 |
|---|------|----------|----------|
| 37 | 서신각 수신함 | `client/lib/features/seosingak/screens/seosingak_inbox_screen.dart` | 봉인/미봉인 서신 목록 |
| 38 | sealed_envelope 위젯 | `client/lib/features/seosingak/widgets/sealed_envelope.dart` | 봉인 편지 시각 표현 |
| 39 | 기별 올리기 화면 | `client/lib/features/seosingak/screens/seosingak_compose_screen.dart` | 한지 편지지 + 500자 |
| 40 | 서신 열람 화면 | `client/lib/features/seosingak/screens/seosingak_read_screen.dart` | 봉인 개봉 + 참조 서찰 |
| 41 | chamjo_seochal 위젯 | `client/lib/features/seosingak/widgets/chamjo_seochal.dart` | 사료 출처 참조 서찰 |
| 42 | 사유록 화면 | `client/lib/features/sayurok/screens/sayurok_screen.dart` | 글담·서신 통합 타임라인 |
| 43 | 모드 전환 로직 | `client/lib/core/services/mode_service.dart` | 담소당↔서신각 테마 전환 |
| 44 | API 클라이언트 | `client/lib/core/network/api_client.dart` | REST 호출 래퍼 |

**Sprint 3 완료 조건**: 앱에서 담소당 채팅 + 서신각 기별 올리기가 실제 서버와 통신

---

## Sprint 4 — 통합 QA + 출시 준비 (7–8주차)

### Week 7: QA

| # | 작업 | 파일 경로 | 완료 조건 |
|---|------|----------|----------|
| 45 | 담소당 품질 평가 50문항 | `tests/eval/damsodang_eval.json` | 어투 적합률 ≥85% |
| 46 | 서신각 품질 평가 50문항 | `tests/eval/seosingak_eval.json` | 서신 톤 적합률 ≥90% |
| 47 | 환각률 측정 | `tests/eval/hallucination_eval.py` | 환각 ≤5% |
| 48 | 성능 테스트 | `tests/perf/latency_test.py` | TTFT <800ms, E2E <5s |
| 49 | FCM 푸시 테스트 | — | 서신각 도착 알림 수신 확인 |
| 50 | E2E 시나리오 테스트 | — | 인연의뜰→매칭→담소당→서신각 전체 플로우 |

### Week 8: 마무리

| # | 작업 | 완료 조건 |
|---|------|----------|
| 51 | 버그 수정 스프린트 | QA에서 발견된 버그 전부 해결 |
| 52 | UI 폴리싱 | 애니메이션, 전환 효과, 로딩 상태 |
| 53 | TestFlight / 내부 APK 배포 | 테스트 기기 3대 이상 |
| 54 | 유저 테스트 10명 | SUS ≥72, 모드 전환 직관성 ≥4.0 |
| 55 | devlog 연구 데이터 정리 | Markdown 내보내기 → 논문 부록 준비 |

**[연구 기록]** 가장 중요한 시점:
- 50문항 평가 결과 전수 기록 (엑셀 or JSON)
- 유저 테스트 인터뷰 녹음 + 전사
- 환각 발생 사례 전수 분류 (taxonomy)

---

## 완료 후 체크리스트

```
□ Pinecone에 400건 임베딩 업로드됨
□ 담소당 API: POST /damsodang/message 정상 작동
□ 담소당 WS: /ws/damsodang/stream 스트리밍 작동
□ 서신각 API: POST /seosingak/send → GET /inbox → POST /open/{id} 작동
□ 서신각 스케줄러: 크론 기반 답장 생성 → FCM 푸시
□ ToneAdapter: 같은 질문에 담소당/서신각 어투 구분됨
□ HallucinationFilter: 사료 이탈 질문에 거절 응답
□ Flutter 앱: 7개 핵심 화면 작동
□ 이중 테마: 담소당(낮) ↔ 서신각(밤) 전환
□ 품질 KPI: 어투적합률 ≥85%, 사료근거율 ≥90%, 환각 ≤5%
□ devlog.html에 모든 의사결정·실험 결과 기록됨
□ docs/dashboard.html 체크리스트 업데이트됨
```

---

## Quick Reference

| 명령어 | 용도 |
|--------|------|
| `cd infra && docker-compose up -d` | DB + Redis 기동 |
| `cd server && uvicorn app.main:app --reload` | 서버 기동 |
| `cd client && flutter run` | 앱 실행 |
| `curl localhost:8000/docs` | Swagger UI |
| `open docs/dashboard.html` | PM 대시보드 |
| `open docs/devlog.html` | 연구 개발일지 |
