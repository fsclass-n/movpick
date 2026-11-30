<div align="center">

# 🎬 movpick

### 명당 자리가 비는 순간, 가장 먼저
멀티플렉스 3사(CGV · 메가박스 · 롯데시네마) 상영 시간표·잔여석을 **30분마다 자동 수집**하고,<br />
좌석을 **명당 점수**로 평가해 감시 중인 자리에 **취소표가 생기면 WebSocket으로 즉시 알려주는** 서비스

<br />

[![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Playwright](https://img.shields.io/badge/Playwright-1.52-2EAD33?style=flat-square&logo=playwright&logoColor=white)](https://playwright.dev/python/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![TiDB](https://img.shields.io/badge/TiDB_Cloud-MySQL_compatible-E30C34?style=flat-square&logo=tidb&logoColor=white)](https://www.pingcap.com/tidb-cloud/)
[![Docker](https://img.shields.io/badge/Docker-Chromium_bundled-2496ED?style=flat-square&logo=docker&logoColor=white)](Dockerfile)
<br />
[![CI](https://img.shields.io/github/actions/workflow/status/fsclass-n/movpick/ci.yml?branch=main&label=CI&style=flat-square)](https://github.com/fsclass-n/movpick/actions/workflows/ci.yml)
[![pytest](https://img.shields.io/badge/pytest-25_passed-0A9EDC?style=flat-square&logo=pytest&logoColor=white)](backend/tests)
[![License](https://img.shields.io/github/license/fsclass-n/movpick?style=flat-square&color=blue)](LICENSE)
[![Issues](https://img.shields.io/github/issues/fsclass-n/movpick?style=flat-square)](https://github.com/fsclass-n/movpick/issues)
[![Repo size](https://img.shields.io/github/repo-size/fsclass-n/movpick?style=flat-square)](https://github.com/fsclass-n/movpick)
[![Last commit](https://img.shields.io/github/last-commit/fsclass-n/movpick?style=flat-square)](https://github.com/fsclass-n/movpick/commits/main)

<br />

<a href="https://fsclass-n.github.io/movpick/"><img src="https://img.shields.io/badge/▶_10분_발표·시연_영상_보기-FF3D57?style=for-the-badge" alt="10분 발표·시연 영상" /></a>

<br /><br />

<img src="assets/screens/seat.jpg" width="49%" alt="좌석 맵 · 명당 하이라이트" /> <img src="assets/screens/popup.jpg" width="49%" alt="실시간 취소표 알림" />

</div>

---

## 📌 Overview

| | |
|---|---|
| **문제** | 명당 자리는 매진 후 **취소표**로 풀리지만 언제 풀릴지 알 수 없어, 3사 앱을 반복 새로고침해야 합니다. 또한 목록은 잔여석 **숫자**만 보여 줄 뿐 *어느 자리*가 비었는지는 알려 주지 않습니다. |
| **해결** | 수집은 RPA가, 감시는 서버가 맡고 사용자는 *"내 명당 자리가 비었다"* 는 알림만 받습니다. |
| **범위** | 서울 · 경기 · 인천 **18개 극장**(3사 × 6) · 오늘부터 **7일**(달력 선택) · 수집 30분 주기 · 좌석 감시 20초 주기 |
| **검증** | pytest **25개** · CI(테스트 → 프런트 빌드 → Docker 이미지 기동 점검) · 좌석 비움 → 팝업 E2E 약 **4.7초**(시뮬레이션 환경 실측) |
| **권한** | 일반 회원 / **읽기 전용** 테스트 관리자 / `.env` 실제 관리자 — 쓰기 API는 서버가 **403**으로 강제 |

> **체험 계정** — 로그인 화면의 원클릭 버튼으로 바로 진입할 수 있습니다.
> 일반 회원 `user@movpick.app` / `Movpick!2026` · 시스템 관리자(읽기 전용) `admin@movpick.app`

## ✨ Key Features

| 기능 | 설명 | 구현 포인트 |
|---|---|---|
| **상영 시간표 동기화** | 3사 · 서울/경기/인천 · 달력으로 날짜 선택 · 체인/지역/검색 필터 | 체인별 어댑터, HTTP 우선 → Playwright 폴백, 체인·일자 단위 실패 격리 |
| **명당 자리 추천** | 좌석 맵에 명당 하이라이트 · 히트맵 · 추천 4석 | NumPy 거리 함수 점수, 상위 18%, 잔여석 수 기반 배치 재구성 |
| **실시간 취소표 알림** | 명당/선택 좌석 감시 → 팝업 · 토스트 · OS 알림 | 좌석 집합 diff → 사용자별 WebSocket, Telegram/Discord/Email 웹훅 |
| **인증 · 보안** | 이메일 가입, Google/Naver/Kakao OAuth, 원클릭 체험 로그인 | JWT · bcrypt · OAuth state JWT 서명 · 복귀 Origin 화이트리스트 |
| **관리자 백오피스** | 크롤러 주기/실행/로그, 수집 진단, Plotly 리포트, 회원 권한 변경 | 서버 측 RBAC, 권한 변경을 WebSocket으로 대상 화면에 즉시 반영 |

---

## 🏗 Architecture & Data Pipeline

```mermaid
flowchart LR
    subgraph Client["Client · React 19 + Vite + Tailwind v4"]
        UI["상영작 · 좌석 맵 · 감시 · 관리자"]
    end

    subgraph API["FastAPI · Docker · single worker"]
        direction TB
        SCH["Crawler loop<br/>asyncio · 30분"]
        MON["Seat monitor<br/>20초 · diff"]
        REST["REST API<br/>JWT · RBAC"]
        WS["WebSocket hub<br/>사용자별 푸시"]
        ING["Ingest API<br/>X-RPA-Token"]
    end

    subgraph RPA["RPA adapters"]
        MB["Megabox · Lotte<br/>JSON via Requests"]
        CGV["CGV<br/>XHR 헤더 HTTP → Playwright"]
    end

    KR["국내 원격 수집기<br/>rpa.runner --push"]
    DB[("TiDB Cloud<br/>MySQL 호환 · TLS")]
    HOOK["Telegram · Discord · Email"]

    SCH -->|asyncio.to_thread| RPA
    RPA -->|"중복 제거 · upsert"| DB
    KR -->|"국외 IP 차단 체인"| ING --> DB
    MON -->|"좌석 변동 · 신규 빈 좌석"| DB
    MON --> WS
    MON --> HOOK
    UI <-->|HTTPS| REST <--> DB
    WS -->|"WSS seat_alert"| UI
```

```text
 수집                      정제                         저장                          추천                         알림
┌──────────────┐   ┌─────────────────────┐   ┌──────────────────────────┐   ┌────────────────────┐   ┌─────────────────────────┐
│ Scheduler    │   │ BS4 텍스트 정제      │   │ upsert                   │   │ 잔여석 수 → 배치    │   │ Monitor (20s)           │
│ 30분 · N일   │──▶│ external_id 중복 제거│──▶│ UNIQUE(chain,external_id)│──▶│ 재구성(reconcile)   │──▶│ 새로 빈 좌석            │
│ 3사 18개 극장│   │ 실데이터/모의 분리   │   │ crawl_logs 이력          │   │ NumPy 명당 상위 18% │   │  ∩ 감시 대상            │
│ HTTP→Browser │   │ 로컬(KST) 시각 기록  │   │ 실데이터 보호 정책       │   │ 추천 좌석 Top 4     │   │  − 이미 알린 좌석       │
└──────────────┘   └─────────────────────┘   └──────────────────────────┘   └────────────────────┘   │ → WebSocket · 웹훅      │
                                                                                                      └─────────────────────────┘
```

| 설계 결정 | 이유 | 트레이드오프 |
|---|---|---|
| 수집·감시를 API 프로세스 안의 **asyncio 백그라운드 루프**로 | 별도 워커·큐 없이 무료 티어에서 운영, 배포 단위 단순화 | 워커 1개로 제한 → 확장 시 Redis Pub/Sub 등으로 분리 필요 |
| 동기 크롤러를 `asyncio.to_thread`로 실행 | Requests/Playwright sync API가 이벤트 루프(WebSocket)를 막지 않음 | 체인·일자를 순차 수집(동시성 대신 단순성) |
| 프런트(정적) / API(Docker) / DB(TiDB) **분리 배포** | 장애·배포 영향 격리 | CORS · OAuth 복귀 Origin 화이트리스트 관리 필요 |
| 수집 위치와 수신 서버 분리 (`/api/rpa/ingest`) | 국외 IP를 차단하는 사이트를 국내 수집기로 우회 | 수집기 운영 환경이 별도로 필요 |
| 지역을 DB 컬럼이 아닌 **극장명 키워드**(`rpa/regions.py`)로 판별 | 스키마 변경·마이그레이션 없이 기존/원격 수집 데이터에 즉시 적용 | 신규 극장 추가 시 키워드 점검 필요 |

---

## 🧩 Key Technical Challenges & Solutions

### 1. WAF 차단 대응과 Playwright 비용 최소화

| 단계 | 관찰 | 조치 |
|---|---|---|
| ① | CGV 스케줄 API에 일반 `curl` → **403** | Playwright로 예매 페이지를 연 뒤 **브라우저 컨텍스트 안에서 `fetch`** → 성공 |
| ② | 원인 분리: `Referer` · `Origin` · `Sec-Fetch-*`를 갖춘 요청은 **브라우저 없이도 200** | **HTTP 우선 → 실패 시에만 Playwright 폴백** 2단계 어댑터로 변경 → 평소엔 Chromium을 띄우지 않음 |
| ③ | Render 배포 후 두 방식 모두 **403** | Cloudflare `cf-ray` 접속 거점 비교: 국내 **ICN 통과 / 미국 PDX 차단** → 헤더가 아닌 **국외 IP 차단**으로 결론 |
| ④ | 서버 직접 수집 불가 | 국내 원격 수집기 → **토큰 인증 수신 API**(`secrets.compare_digest`) 구조로 전환, 관리자 **수집 진단**(저장 없는 실접속 테스트), 국내 VM 설치 스크립트 |

- **브라우저 사용 최소화가 핵심 최적화**: 브라우저는 폴백일 때만 실행하고, `headless` 모드(`RPA_HEADLESS`) + `--no-sandbox --disable-dev-shm-usage`로 컨테이너에서 기동합니다. 한 번 연 페이지에서 **여러 극장 URL을 `Promise.all`로 한꺼번에 `fetch`** 해 브라우저 기동 횟수를 1회로 제한합니다.
- Chromium은 **빌드 타임**에 이미지에 설치(`playwright install --with-deps chromium`)하고, 국내 수집기 전용 이미지는 `INSTALL_BROWSER=false` 경량 빌드(국내 IP에서는 HTTP만으로 충분)로 분리했습니다.
- `python:3.11-slim`이 Debian 13으로 바뀌어 Playwright 의존성 설치가 깨진 문제 → `slim-bookworm`으로 고정했습니다.

### 2. 30분 주기 동기화 · 중복 처리 · 정합성

- **멱등 적재**: `(chain, external_id)` UNIQUE + upsert. 롯데시네마 응답의 **중복 회차**가 UNIQUE 위반으로 루프를 멈춘 사례 → 적재 전 `external_id` 기준 중복 제거 + **체인·일자 단위 실패 격리**(한 곳이 실패해도 나머지는 계속).
- **실데이터 보호 정책**: 수집이 실패해도 해당 일자 실데이터가 있으면 **모의 데이터로 덮지 않습니다**(TTL 180분 초과 시 '갱신 지연'으로 표시). 실데이터가 도착하면 같은 일자의 모의 회차를 정리해 **혼재를 방지**합니다.
- **좌석 배치 보정**: 재수집 시 잔여석 수에 맞춰 기존 배치를 **최소 변경**(`reconcile`)해 감시 중인 좌석 상태가 불필요하게 흔들리지 않습니다.
- **시간대**: DB `now()` 기본값(UTC)과 상영 시각(KST)이 9시간 어긋난 문제 → 앱 측 로컬 시각 기록 + 컨테이너 `TZ=Asia/Seoul`.
- **수집 범위 정합성**: 달력 선택 범위(7일)와 수집 일수가 어긋나면 빈 날짜가 노출되므로, 수집 일수를 `CRAWL_DAYS`(기본 7)로 설정화해 맞췄습니다.
- **관측성**: `crawl_logs`(성공/실패 · 출처 real/mock · 건수 · 소요 ms · 트리거) + Plotly 리포트, `/health`가 배포 커밋 해시를 반환합니다.

### 3. 명당 추천 · 추천 이유 산출 로직

```python
# rpa/seatmap.py — 스크린 기준 약 62% 깊이 · 중앙 열에 가까울수록 높은 점수
r0, c0 = (rows - 1) * 0.62, (cols - 1) / 2
dr, dc = abs(r - r0) / (rows - 1), abs(c - c0) / (cols - 1)
score  = clip(1 - (1.6 * dr + 1.4 * dc) ** 1.2, 0, 1)      # 명당 = 상위 18% (np.quantile)
```

- **배치 재구성**: 영화관은 잔여석 *수*만 공개합니다 → 총 좌석 수에 맞춰 배치를 만들고(뒷줄 양끝 제거로 정원 보정), 점유 좌석은 `(0.35 + score)³` 가중 샘플링으로 *명당부터 팔리는* 분포를 재현합니다. **추정값임을 UI에 명시**합니다.
- **추천 이유의 시각화**: 현재 비어 있는 명당 중 점수 상위 4석을 추천하고, 점수 히트맵으로 "왜 이 자리인지"를 보여 줍니다.
- **인기 순위 왜곡 방지**: 예매율만 쓰면 회차 1개짜리 영화가 1위로 튀므로 **판매 좌석 수 합계**(pandas) 기준 + 실데이터 우선으로 집계합니다.
- **알림 대상 산출**: `현재 빈 좌석 ∩ 감시 대상(명당 전체 | 선택 좌석) − last_notified_seats` → **새로 빈 좌석만** 전송해 중복 알림을 막습니다.
- **지역 · 날짜 필터**: 서울/경기/인천은 극장명 키워드 → SQL `LIKE` 조건으로 필터링(`김포공항`처럼 키워드가 겹치는 서울 극장은 예외 처리), 날짜는 달력(`input[type=date]`)으로 선택합니다.

### 4. 운영 환경 이슈

| 증상 | 원인 | 해결 |
|---|---|---|
| Google 로그인 `redirect_uri_mismatch` | 운영 `BACKEND_URL`이 localhost로 남음 | 프록시 헤더를 반영한 **요청 기준 콜백 URL** 생성(명시적 공개 URL은 우선) |
| 소셜 로그인 후 404 | 정적 호스팅에 SPA 리라이트 부재 | 결과를 루트(`/#oauth_token=`)로 받아 호스팅 설정과 무관하게 동작 |
| 체험 관리자 계정 공개 위험 | 비밀번호가 화면에 노출되는 데모 계정 | **읽기 전용** — 쓰기 API는 서버가 403, 실제 관리자는 `.env`로만 생성(강등 불가) |

---

## 🛠 Tech Stack

| 영역 | 기술 | 선택 이유 |
|---|---|---|
| **Backend** | Python 3.11 · FastAPI · SQLAlchemy 2 · Pydantic · PyJWT · bcrypt · httpx | async + WebSocket 기본 지원, 입력 검증, Swagger 자동 문서 |
| **Frontend** | React 19 · Vite 6 · Tailwind CSS v4 · React Router 7 · FontAwesome | 좌석 맵·실시간 상태의 컴포넌트화, WebSocket 지수 백오프 재연결 |
| **RPA / Data** | Playwright(Chromium) · Requests · BeautifulSoup4 · NumPy · pandas · Plotly | HTTP 우선, WAF 시 실제 브라우저 · 좌석 점수 벡터 연산 · 집계 · 리포트 |
| **Database** | TiDB Cloud(MySQL 호환, TLS) · 로컬/테스트는 SQLite | 운영과 동일한 SQL 호환, 환경변수 하나로 SQLite 폴백 |
| **Realtime** | WebSocket(사용자별 채널) · Telegram · Discord · SMTP | 브라우저 팝업 + 외부 채널 동시 알림 |
| **Infra / CI** | Docker · Docker Compose · Render · Netlify · GitHub Actions · GitHub Pages | 빌드 타임 Chromium, 프런트/백 독립 배포, CI 품질 게이트 |

---

## 🔌 API Architecture

| 그룹 | 엔드포인트 | 설명 |
|---|---|---|
| Auth | `POST /api/auth/signup` · `/login` · `/demo/{user\|admin}` · `GET /me` · `/providers` | 이메일·체험 로그인, JWT 발급 |
| OAuth | `GET /api/auth/oauth/{google\|naver\|kakao}/login` · `/callback` | state JWT 서명, Origin 화이트리스트 복귀 |
| Showtimes | `GET /api/showtimes?date=&chain=&region=&q=` · `/{id}` · `/{id}/seats` · `GET /api/movies` · `/api/chains` · `/api/regions` | 시간표 · 좌석 배치 · 명당 · 추천 좌석 |
| Stats | `GET /api/stats/booking-rates` | 판매 좌석 기준 인기 순위 · 체인별 예매율 |
| Watches | `GET·POST /api/watches` · `PATCH·DELETE /api/watches/{id}` · `GET /api/watches/channels` | 명당/선택 좌석 감시, 알림 채널 |
| Admin | `/api/admin/users` · `/users/{id}/role` · `/crawler` · `/crawler/run` · `/crawler/probe` · `/crawler/logs` · `/summary` | RBAC — 쓰기는 읽기 전용 계정에 403 |
| RPA Ingest | `POST /api/rpa/ingest` · `GET /api/rpa/ping` | 원격 수집기 데이터 수신(`X-RPA-Token`) |
| Realtime · Ops | `WS /ws?token=` · `GET /health` | `seat_alert` · `seat_update` · `role_changed` · 배포 커밋 확인 |

전체 명세: **[movpick-api.onrender.com/docs](https://movpick-api.onrender.com/docs)** (Swagger)

---

## 📂 Directory Structure

```text
movpick/
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI 앱 · lifespan(DB 초기화, 크롤러/모니터 루프) · /ws · /health
│   │   ├── config.py · db.py  # 단일 .env 설정 · TiDB(TLS) / SQLite 폴백
│   │   ├── models.py          # User · Showtime(region 프로퍼티) · SeatWatch · CrawlLog
│   │   ├── schemas.py         # Pydantic 입출력 스키마
│   │   ├── security.py        # JWT · bcrypt · 비밀번호 규칙 · require_admin(_write)
│   │   ├── routers/           # auth · showtimes · watches · admin · rpa(ingest)
│   │   └── services/          # crawler(동기화·정합성) · monitor(좌석 diff) · notifier(웹훅) · ws(허브)
│   └── tests/                 # pytest 25개
├── rpa/
│   ├── adapters/              # cgv(HTTP→Playwright) · megabox · lotte · mock
│   ├── regions.py             # 서울/경기/인천 판별
│   ├── seatmap.py             # 배치 재구성 · 명당 점수 · 변동 시뮬레이션
│   ├── service.py             # crawl_chain(auto | real | mock)
│   └── runner.py              # CLI · 원격 수집기(--push · --every)
├── frontend/src/              # pages(Home · Showtime · Alerts · Admin · Login) · components · context · lib
├── scripts/                   # 국내 VM 수집기 설치 · Windows 수집기
├── docs/                      # 발표자료 · 산출물 · 영상 제작 도구
├── Dockerfile · docker-compose.yml · render.yaml · netlify.toml
└── .github/workflows/         # ci · pages · cgv-collector
```

---

## ✅ Quality

- **pytest 25개** — 비밀번호 규칙, 좌석 배치 정원·잔여석 일치, 가입/로그인, RBAC(읽기 전용 403 · `.env` 관리자 보호), 감시 → 알림 diff, 수신 API 토큰, 실데이터 보호·혼재 방지, OAuth `redirect_uri`, 지역 필터
- **CI** — `backend`(pytest, RPA 비활성 · 임시 DB) → `frontend`(build) → `docker`(API 이미지 + 경량 수집기 이미지 빌드, 컨테이너 `/health` 기동 점검) → `deploy`

## 🚀 Quick Start

```bash
cp .env.example .env                       # TiDB 미설정 시 SQLite로 동작
py -3.11 -m venv .venv && .venv/Scripts/python -m pip install -r requirements.txt
.venv/Scripts/python -m playwright install chromium
.venv/Scripts/python -m uvicorn backend.app.main:app --reload --port 8000
cd frontend && npm ci && npm run dev       # http://localhost:5173
```

환경 변수 · 배포 · 원격 수집기 설정은 **[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)** 를 참고하세요.

## ⚠️ Known Limitations

- 영화관은 잔여석 **수**만 공개하므로 좌석 단위 배치는 **추정값**입니다(화면에 표기). 기본값(`SEAT_SIMULATION=true`)에서는 크롤링 사이 구간의 취소표/신규 예매를 **시뮬레이션**하며, 알림 지연 4.7초도 이 환경에서 측정한 값입니다.
- CGV는 국외 IP를 차단하므로 **국내 수집기**가 필요합니다. 수집기가 없으면 체인별 데모 모드로 운영합니다. 원격 수집기는 `--days 7`로 실행해야 달력 범위 전체가 채워집니다.
- 수집·감시 루프가 API 프로세스 안에 있어 **단일 워커**로 운영합니다(확장 계획: Redis Pub/Sub, Alembic 마이그레이션).

## 📄 License

[MIT](LICENSE)

## 👥 Team

**Team movpick** — 박미금(조장) · 김모란 · 이오리 · 홍기흥
