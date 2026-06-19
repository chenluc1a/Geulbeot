# ══════════════════════════════════════
# 글벗 — Makefile
# ══════════════════════════════════════

.PHONY: infra server client test clean

# ── 인프라 ──
infra-up:
	cd infra && docker-compose up -d
	@echo "✅ PostgreSQL + Redis 기동 완료"

infra-down:
	cd infra && docker-compose down

infra-reset:
	cd infra && docker-compose down -v && docker-compose up -d
	@echo "🔄 DB 초기화 완료"

# ── 서버 ──
server:
	cd server && source .venv/bin/activate && uvicorn app.main:app --reload --port 8000

server-setup:
	cd server && python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt
	cp server/.env.example server/.env
	@echo "⚠️  server/.env 파일에 API 키를 채워주세요"

# ── 클라이언트 ──
client:
	cd client && flutter run

client-setup:
	cd client && flutter pub get

# ── 테스트 ──
test-server:
	cd server && pytest tests/ -v

test-eval:
	cd server && python -m tests.eval.damsodang_eval
	cd server && python -m tests.eval.seosingak_eval

# ── 사료 파이프라인 ──
crawl:
	cd data-pipeline && python crawlers/sillok_crawler.py
	cd data-pipeline && python crawlers/nanjung_crawler.py

process:
	cd data-pipeline && python processors/semantic_chunker.py
	cd data-pipeline && python processors/embedding_engine.py
	cd data-pipeline && python processors/pinecone_uploader.py

validate:
	cd data-pipeline && python validators/retrieval_test.py

pipeline: crawl process validate
	@echo "✅ 사료 파이프라인 전체 실행 완료"

# ── 문서 ──
dashboard:
	open docs/dashboard.html || xdg-open docs/dashboard.html

devlog:
	open docs/devlog.html || xdg-open docs/devlog.html

# ── 전체 셋업 ──
setup: infra-up server-setup client-setup
	@echo ""
	@echo "══════════════════════════════════════"
	@echo "  글벗 개발 환경 준비 완료"
	@echo "  1. server/.env 에 API 키 입력"
	@echo "  2. make server  (서버 기동)"
	@echo "  3. make client  (앱 실행)"
	@echo "══════════════════════════════════════"

# ── 정리 ──
clean:
	find . -type d -name __pycache__ -exec rm -rf {} +
	find . -name "*.pyc" -delete
