<div align="center">

<sub>NOW SHOWING &nbsp; / &nbsp; RPA × SEAT INTELLIGENCE × REALTIME</sub>

# 🎬 MOVPICK

### 매진된 명당, 다시 비는 순간을 놓치지 않도록.

CGV · 메가박스 · 롯데시네마의 상영 시간표를 모으고,<br />
좌석의 위치를 점수화해 **명당 추천부터 취소표 알림까지** 연결하는 영화 예매 보조 서비스

<br />

[![Python 3.11](https://img.shields.io/badge/Python-3.11-15202B?style=flat-square&logo=python&logoColor=F5C518)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-15202B?style=flat-square&logo=fastapi&logoColor=34D399)](https://fastapi.tiangolo.com/)
[![Playwright](https://img.shields.io/badge/Playwright-1.52-15202B?style=flat-square&logo=playwright&logoColor=F5C518)](https://playwright.dev/python/)
[![React 19](https://img.shields.io/badge/React-19-15202B?style=flat-square&logo=react&logoColor=60A5FA)](https://react.dev/)
[![TiDB Cloud](https://img.shields.io/badge/TiDB-Cloud-15202B?style=flat-square&logo=tidb&logoColor=FF3D57)](https://www.pingcap.com/tidb-cloud/)
<br />
[![CI](https://img.shields.io/github/actions/workflow/status/fsclass-n/movpick/ci.yml?branch=main&label=CI&style=flat-square&color=34D399)](https://github.com/fsclass-n/movpick/actions/workflows/ci.yml)
[![License](https://img.shields.io/github/license/fsclass-n/movpick?style=flat-square&color=F5C518)](LICENSE)
[![Open issues](https://img.shields.io/github/issues/fsclass-n/movpick?style=flat-square&color=FF3D57)](https://github.com/fsclass-n/movpick/issues)
[![Repo size](https://img.shields.io/github/repo-size/fsclass-n/movpick?style=flat-square&color=60A5FA)](https://github.com/fsclass-n/movpick)

<br />

[![WATCH THE FILM](https://img.shields.io/badge/▶_10분_발표·시연_영상-FF3D57?style=for-the-badge)](https://fsclass-n.github.io/movpick/)
&nbsp;
[![ENTER THE CINEMA](https://img.shields.io/badge/상영관_입장-movpick.onrender.com-1B1B29?style=for-the-badge)](https://movpick.onrender.com/)

<br /><br />

<sub>━━━━━━━━━━━━━━━  🎟️  ADMIT ONE  ·  SEOUL / GYEONGGI / INCHEON  ━━━━━━━━━━━━━━━</sub>

</div>

---

## 01 / THE PREMISE — 왜 만들었나요?

> **“잔여석은 12석. 그런데 내가 원하는 명당은 비었을까?”**

기존 영화 예매 화면은 상영관의 남은 좌석 *수*는 보여 주지만, 여러 극장을 오가며 원하는 좌석을 찾고 취소표를 기다리는 일은 사용자 몫입니다. movpick은 **수집 → 추천 → 감시 → 알림**을 하나의 관람 동선으로 묶었습니다.

| 상영 안내 | movpick의 답 |
|:---|:---|
| **어디서?** | 3사 18개 수집 대상 극장의 시간표를 날짜·지역(서울/경기/인천)·체인별로 탐색 |
| **어느 자리?** | 스크린과 좌석의 상대 위치를 점수화하고 비어 있는 명당 중 최대 4석을 추천 |
| **언제?** | 명당 전체 또는 지정 좌석을 감시하고, 새로 빈 자리만 사용자별로 알림 |

> [!IMPORTANT]
> 영화관 API는 **잔여석 수**만 제공합니다. movpick의 좌석별 점유 상태와 명당 히트맵은 실제 좌석 배치가 아닌 **추정 모델**입니다. 기본 설정의 크롤링 사이 취소표 이벤트도 시뮬레이션이며, 실제 특정 좌석의 취소를 보장하지 않습니다.

---

## 02 / ON SCREEN — 서비스 장면

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="assets/screens/home.jpg" alt="영화와 극장별 상영 시간표 화면" width="100%" /><br />
      <strong>SCENE 01 · 상영작 탐색</strong><br />
      날짜 달력, 서울·경기·인천 및 영화관 체인 필터로 회차와 잔여석을 확인합니다.
    </td>
    <td width="50%" valign="top">
      <img src="assets/screens/seat.jpg" alt="명당 하이라이트가 표시된 좌석 지도" width="100%" /><br />
      <strong>SCENE 02 · 명당 찾기</strong><br />
      좌석 히트맵과 추천 좌석을 보고 명당 전체 또는 원하는 좌석을 감시합니다.
    </td>
  </tr>
</table>

<sub>화면 이미지는 기능 확장 전 촬영본으로, 현재 서비스에는 날짜 달력과 지역 필터가 추가되었습니다.</sub>

<p align="center"><img src="assets/screens/popup.jpg" alt="새로 빈 좌석을 알려주는 팝업 화면" width="76%" /><br /><sub>SCENE 03 · 새로 빈 좌석을 감지하면 해당 사용자에게 WebSocket 알림</sub></p>

**관람 동선** &nbsp; `날짜/지역 선택` → `영화·회차 확인` → `좌석 점수 확인` → `감시 등록` → `새 빈자리 알림`

---

## 03 / PROJECTION ROOM — Architecture & Data Pipeline

```mermaid
flowchart LR
    A["30분 주기 수집 루프<br/>오늘부터 기본 7일"] --> B["3사 RPA 어댑터<br/>Requests / Playwright"]
    K["국내 원격 수집기<br/>국외 IP 차단 대응"] --> I["토큰 인증 Ingest API"]
    B --> C["정제 · 중복 제거<br/>체인별 실패 격리"]
    I --> C
    C --> D[("TiDB Cloud<br/>상영 회차 · 감시 · 로그")]
    D --> E["좌석 배치 추정<br/>NumPy 명당 점수"]
    E --> F["20초 주기 감시<br/>신규 빈 좌석 diff"]
    F --> G["사용자별 WebSocket<br/>Telegram · Discord · Email"]
    D --> H["FastAPI REST"]
    H --> J["React 상영관 UI"]
    G --> J
```

| 릴 | 핵심 구현 | 설계 의도 |
|:---|:---|:---|
| **01 · 수집** | 체인별 어댑터가 동기식 Requests/Playwright로 상영 정보를 조회합니다. 백그라운드 루프는 `asyncio.to_thread`로 호출합니다. | 외부 I/O가 API 이벤트 루프와 WebSocket을 막지 않도록 분리 |
| **02 · 적재** | `(chain, external_id)` 유일 제약 + 적재 전 ID 중복 제거 + 기존 회차 갱신 | 재실행에 안전한 적재. 수집 실패 시 기존 실데이터를 모의 데이터로 덮지 않음 |
| **03 · 추천** | 잔여석 *수*를 바탕으로 좌석 상태를 추정하고 NumPy로 위치 점수 산출 | 스크린 기준 약 62% 깊이와 중앙 열을 선호; 상위 약 18%를 명당으로 분류 |
| **04 · 감시** | 감시 좌석과 현재 빈 좌석의 교집합에서 이미 알린 좌석을 제외 | 사용자별 중복 알림 방지; WebSocket과 설정된 외부 채널로 전달 |

API 내 수집·감시 루프는 **단일 워커**를 전제로 합니다. 운영은 TiDB Cloud(TLS), DB 설정이 없는 로컬은 SQLite를 사용합니다.

---

## 04 / BEHIND THE SCENES — 기술적 난관

### TAKE 01 · CGV 차단: 브라우저를 더 쓰는 대신 덜 쓰기

일반 HTTP 호출이 차단되는 CGV는 브라우저와 같은 XHR 헤더(`Referer`, `Origin`, `Sec-Fetch-*`)로 **HTTP를 먼저 시도**하고, 실패할 때만 Playwright Chromium으로 폴백합니다. 폴백에서는 예매 페이지를 한 번 연 뒤 브라우저 컨텍스트에서 여러 극장 URL을 `Promise.all`로 조회합니다. 동기 수집은 `asyncio.to_thread`로 넘겨 API 응답성을 유지합니다.

배포 환경에서 **국외 IP 자체가 차단**될 때는 헤더/브라우저만으로 해결되지 않습니다. 국내 수집기가 실데이터를 모아 `X-RPA-Token` 인증을 거친 `/api/rpa/ingest`로 보내도록 수집 위치와 API 서버를 분리했습니다. → [CGV 어댑터](rpa/adapters/cgv.py) · [원격 수집기](rpa/runner.py)

### TAKE 02 · 30분 동기화: “다시 받아도 같은 데이터”

수집 응답의 중복 회차는 `external_id`로 먼저 제거하고, DB에서는 `(chain, external_id)` 제약 아래 갱신합니다. 수집은 체인·일자 단위로 순차 처리해 한 번의 실패가 나머지 회차의 수집을 멈추지 않도록 했습니다. 기존 **실데이터가 있는 날** 수집이 실패하면 모의 데이터로 덮지 않고, 오래된 데이터는 TTL 기준으로 갱신 지연을 표시합니다. 새 실데이터가 도착하면 같은 날의 모의 회차를 정리합니다. → [동기화 정책](backend/app/services/crawler.py)

### TAKE 03 · 좌석 정보가 없는데 어떻게 명당을 추천하나요?

```text
기준점  = ((행 수 - 1) × 0.62, (열 수 - 1) ÷ 2)
좌석 점수 = clip(1 - (1.6 × 행 거리 + 1.4 × 열 거리) ^ 1.2, 0, 1)
명당    = 점수 상위 약 18%  →  현재 비어 있는 명당 중 점수 상위 4석
```

영화관의 **잔여석 수**만 실제 수집 값입니다. 좌석별 점유는 점수 가중 샘플링으로 구성하고 재수집 시 `reconcile`로 변경분만 보정합니다. 프런트는 점수 히트맵으로 *추천 이유*를 보여 주고, 추정 배치임을 명시합니다. 모니터는 `현재 빈 대상 좌석 − 직전 알림 좌석`을 계산해 알림 중복을 막습니다. → [좌석 모델](rpa/seatmap.py) · [감시 루프](backend/app/services/monitor.py)

---

## 05 / CREDITS — 기술 스택과 코드 지도

| 파트 | 기술 | 담당 장면 |
|:---|:---|:---|
| **Backend** | Python 3.11 · FastAPI · SQLAlchemy · Pydantic · JWT/bcrypt | 인증·RBAC, REST/WebSocket, 백그라운드 수집/감시 |
| **Frontend** | React 19 · Vite 6 · Tailwind CSS v4 · React Router | 상영작 필터, 좌석 맵/히트맵, 실시간 알림, 관리자 화면 |
| **RPA / Data** | Requests · Playwright · BeautifulSoup · NumPy · pandas · Plotly | 극장별 수집, 텍스트 정제, 명당 점수, 통계/운영 리포트 |
| **Database** | TiDB Cloud(MySQL 호환/TLS) · SQLite(로컬·테스트) | 상영 회차, 사용자 감시, 수집 로그 |
| **Infra** | Docker · Render · Netlify · GitHub Actions | Chromium 포함 API 이미지, 정적 프런트, 테스트/빌드/기동 점검 |

```text
movpick/
├── backend/app/
│   ├── routers/          auth · showtimes · watches · admin · rpa(ingest)
│   ├── services/         crawler · monitor · notifier · ws
│   ├── models.py         User · Showtime · SeatWatch · CrawlLog
│   └── main.py           FastAPI lifespan · /ws · /health
├── backend/tests/        API 및 수집 정합성 테스트
├── rpa/
│   ├── adapters/         cgv · megabox · lotte · mock
│   ├── regions.py        서울/경기/인천 극장명 판별
│   ├── seatmap.py        배치 추정 · 명당 점수 · reconcile
│   └── runner.py         원격 수집 및 CLI
├── frontend/src/         pages · components · context · lib
└── .github/workflows/    CI · Pages · 원격 수집
```

**주요 API** &nbsp; [`GET /api/showtimes`](backend/app/routers/showtimes.py) · [`GET /api/showtimes/{id}/seats`](backend/app/routers/showtimes.py) · [`POST /api/watches`](backend/app/routers/watches.py) · [`POST /api/rpa/ingest`](backend/app/routers/rpa.py) · [`WS /ws`](backend/app/main.py) &nbsp; / &nbsp; [Swagger 전체 명세](https://movpick-api.onrender.com/docs)

---

## 06 / ADMIT ONE — 로컬에서 상영하기

**Python 3.11 · Node.js 필요.** 다음 명령은 Windows Git Bash 기준이며, 명령을 실행하는 위치는 저장소 루트입니다.

```bash
cp .env.example .env                       # DB 미설정 시 로컬 SQLite 사용
py -3.11 -m venv .venv
.venv/Scripts/python -m pip install -r requirements.txt
.venv/Scripts/python -m playwright install chromium
.venv/Scripts/python -m uvicorn backend.app.main:app --reload --port 8000
```

별도 터미널에서:

```bash
cd frontend
npm ci
npm run dev                               # http://localhost:5173
```

```bash
# 저장소 루트에서 검증
.venv/Scripts/python -m pytest -q
cd frontend && npm run build
```

CI는 백엔드 테스트와 프런트 빌드를 실행하고, `main` 푸시에서는 Docker API/경량 수집기 이미지와 `/health` 기동을 확인합니다. 상세 설정은 [개발·배포 가이드](docs/DEVELOPMENT.md)를 참고하세요.

> [!NOTE]
> 수집 간격 기본 30분(`CRAWL_INTERVAL_MINUTES`), 수집 일수 기본 7일(`CRAWL_DAYS`), 감시 간격 기본 20초(`SEAT_MONITOR_INTERVAL_SECONDS`)입니다. 원격 수집기의 `--days` 기본값은 1이므로 7일 범위를 채우려면 별도로 지정해야 합니다. 브라우저 알림 외 Telegram/Discord/Email은 각 채널의 환경 변수 설정이 필요합니다.

<div align="center">

---

<sub>END CREDITS &nbsp; · &nbsp; Team movpick — 박미금 · 김모란 · 이오리 · 홍기흥 &nbsp; · &nbsp; <a href="LICENSE">MIT License</a></sub>

</div>
