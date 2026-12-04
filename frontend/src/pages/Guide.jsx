import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowRight,
  faBell,
  faBolt,
  faChevronDown,
  faCircleCheck,
  faCircleQuestion,
  faClapperboard,
  faCouch,
  faDatabase,
  faGraduationCap,
  faLayerGroup,
  faLocationDot,
  faMagnifyingGlass,
  faPlay,
  faRobot,
  faSatelliteDish,
  faShieldHalved,
  faTicket,
  faTriangleExclamation,
} from '@fortawesome/free-solid-svg-icons'
import { faGithub } from '@fortawesome/free-brands-svg-icons'

const QUICK_STEPS = [
  {
    image: '/images/guide/login.jpg',
    alt: '로그인 화면 — 테스트 계정 간편 로그인',
    title: '체험 계정으로 로그인',
    body: '상영작과 좌석 맵은 로그인 없이도 볼 수 있지만, 취소표 알림은 회원 기능입니다. 로그인 페이지의 테스트 계정 버튼을 누르면 계정 정보가 자동으로 입력되고 바로 로그인됩니다.',
    points: ['테스트 계정 클릭 한 번으로 자동 입력 · 로그인', 'Google · Naver · Kakao 소셜 로그인도 지원', '직접 회원가입하면 나만의 감시 목록 사용'],
  },
  {
    image: '/images/guide/home.jpg',
    alt: '상영작 목록 — 날짜 · 체인 · 지역 필터',
    title: '날짜 · 체인 · 지역으로 상영작 찾기',
    body: 'CGV · 메가박스 · 롯데시네마의 상영 시간표가 30분 주기로 자동 동기화됩니다. 달력으로 상영일을 고르고, 체인과 서울 · 경기 지역 칩으로 좁혀 보세요.',
    points: ['달력으로 오늘부터 7일까지 상영일 선택', '체인별 · 서울/경기 지역별 필터와 제목 · 극장 검색', 'RPA LIVE 배지는 실시간 수집, DEMO 는 데모 데이터'],
  },
  {
    image: '/images/guide/seat.jpg',
    alt: '좌석 맵 — 명당 히트맵과 추천 좌석',
    title: '좌석 맵에서 명당 확인',
    body: '회차를 열면 잔여석 히트맵과 명당 추천 좌석이 보입니다. 명당은 스크린 대비 위치와 중앙 근접도를 점수화한 자리입니다. 좌석 단위 배치는 잔여석 수 기반 추정값이라는 점도 화면에 표기됩니다.',
    points: ['골드 좌석 = 명당(중앙 · 시야 최적 구간)', '명당 잔여석 수와 추천 좌석 목록 제공', '예매된 좌석을 누르면 취소표 알림 안내'],
  },
  {
    image: '/images/guide/watch.jpg',
    alt: '알림 설정 — 감시 중인 회차와 수신 알림',
    title: '감시 등록 → 취소표 실시간 알림',
    body: '"명당 자리 전체 감시" 또는 원하는 좌석을 골라 감시를 등록하세요. 20초 주기로 좌석 변동을 감시하다가 자리가 비는 순간 팝업 · 브라우저 알림 · 웹훅으로 알려드립니다.',
    points: ['명당 전체 감시 또는 좌석 지정 감시', 'WebSocket 팝업 + OS 알림 + 웹훅(Telegram · Discord · 메일)', '알림 설정 페이지에서 감시 켜기 · 끄기 · 삭제'],
  },
]

const PIPELINE = [
  { icon: faClapperboard, label: '3사 극장 사이트', desc: 'CGV · 메가박스 · 롯데시네마' },
  { icon: faRobot, label: 'RPA 수집', desc: '30분 주기 · HTTP 우선' },
  { icon: faDatabase, label: '정제 · 적재', desc: '중복 제거 · 멱등 upsert' },
  { icon: faCouch, label: '좌석 추정 · 명당 점수', desc: '잔여석 수 → 배치 재구성' },
  { icon: faBell, label: '실시간 알림', desc: '20초 감시 · WebSocket · 웹훅' },
]

const TECH_HIGHLIGHTS = [
  {
    icon: faRobot,
    title: 'HTTP 우선 수집 · Playwright 폴백',
    body: '메가박스·롯데시네마는 공개 JSON 엔드포인트를 직접 조회하고, CGV는 헤더 조건을 갖춘 HTTP 요청을 먼저 시도합니다. 차단되면 headless 브라우저를 띄워 한 번 연 페이지에서 여러 극장을 한꺼번에 수집합니다.',
  },
  {
    icon: faCouch,
    title: '좌석 추정 모델 — 추정임을 숨기지 않는 설계',
    body: '영화관은 좌석 단위가 아닌 잔여석 수만 공개합니다. 수집된 수치로 배치를 재구성하고 명당 점수를 매기되, 화면과 문서에 "추정값"이라고 명시합니다.',
  },
  {
    icon: faSatelliteDish,
    title: '실시간 알림 파이프라인',
    body: '20초 주기의 좌석 모니터가 감시 회차의 변동을 감지하면, 사용자별 WebSocket 허브로 팝업을 보내고 웹훅 채널(Telegram · Discord · SMTP)로도 전달합니다. 중복 알림은 차단됩니다.',
  },
  {
    icon: faLocationDot,
    title: '서울 · 경기 전 지점 자동 탐색',
    body: '체인별 지점 목록 API에서 서울 · 경기 지점을 자동으로 찾아 수집하고, 목록 조회가 실패하면 고정 지점 목록으로 폴백합니다. 지점 하나가 실패해도 나머지 수집은 계속됩니다.',
  },
  {
    icon: faShieldHalved,
    title: '권한 분리와 보안',
    body: '일반 회원 · 관리자 RBAC, 공개 테스트 관리자는 읽기 전용(쓰기 요청 403), OAuth 3사 연동, 비밀 값은 .env 로만 관리합니다.',
  },
  {
    icon: faLayerGroup,
    title: '풀스택 단일 저장소',
    body: 'React 19 + Vite + Tailwind v4 프런트엔드와 FastAPI 백엔드, RPA 수집기, CI/CD 파이프라인이 하나의 저장소에 있습니다. pytest 25개로 핵심 규칙의 회귀를 방지합니다.',
  },
]

const FAQS = [
  {
    q: '설치 없이 바로 써볼 수 있나요?',
    a: '네, 웹 서비스입니다. 상영작 조회와 좌석 맵은 로그인 없이 바로 볼 수 있고, 로그인 페이지의 테스트 계정 버튼 한 번이면 알림 기능까지 모두 체험할 수 있습니다.',
  },
  {
    q: '좌석 배치가 실제 영화관과 똑같나요?',
    a: '아닙니다. 영화관은 좌석 단위 점유 정보가 아닌 잔여석 수만 공개하기 때문에, 좌석 단위 배치와 명당 표시는 그 수치를 기반으로 추정한 값입니다. 잔여석 수 자체는 실시간 수집값이며, 화면에도 추정임을 표기해 두었습니다.',
  },
  {
    q: '취소표 알림은 실제 예매 취소인가요?',
    a: '기본 설정에서는 시뮬레이션입니다. 좌석 단위 실측이 불가능해 수집 주기 사이의 변동을 모사해 알림 흐름 전체를 검증합니다. 실데이터 모드에서는 재수집 시 잔여석 수 변화를 기준으로 알림을 보냅니다.',
  },
  {
    q: 'CGV 회차가 안 보이거나 DEMO로만 표시돼요.',
    a: 'CGV는 운영 서버가 있는 해외 리전의 요청을 차단합니다. 로컬이나 국내 수집기에서는 실데이터가 수집되지만, 현재 운영 환경에서는 CGV가 데모 데이터로 표시될 수 있습니다. 메가박스와 롯데시네마는 정상 수집됩니다.',
  },
  {
    q: '이 프로젝트의 코드를 볼 수 있나요?',
    a: 'GitHub에 전체 소스가 공개되어 있습니다. 프런트엔드·백엔드·RPA 어댑터·CI/CD 파이프라인·프로젝트 문서까지 모두 포함되어 있습니다.',
  },
]

function VideoSection() {
  const [playing, setPlaying] = useState(false)
  return (
    <section id="video" className="scroll-mt-24">
      <div className="card overflow-hidden p-0">
        {playing ? (
          <video className="aspect-video w-full bg-ink" src="/video/movpick_highlight.mp4" controls autoPlay playsInline />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group relative block aspect-video w-full" aria-label="데모 영상 재생">
            <img src="/video/video-thumbnail.png" alt="movpick 데모 영상 미리보기" className="size-full object-cover" loading="lazy" />
            <span className="absolute inset-0 flex items-center justify-center bg-ink/30 transition group-hover:bg-ink/40">
              <span className="flex size-20 items-center justify-center rounded-full bg-accent text-2xl text-white shadow-2xl shadow-accent/40 transition group-hover:scale-110">
                <FontAwesomeIcon icon={faPlay} className="ml-1" />
              </span>
            </span>
          </button>
        )}
      </div>
      <p className="mt-3 text-center text-xs text-muted">
        3분 하이라이트 영상 — 상영작 검색부터 취소표 알림까지 실제 동작을 녹화했습니다. 재생 버튼을 누를 때만 영상을 받아옵니다.
      </p>
    </section>
  )
}

function StepCard({ step, index }) {
  const even = index % 2 === 0
  return (
    <div className={`flex flex-col gap-6 lg:items-center lg:gap-10 ${even ? 'lg:flex-row' : 'lg:flex-row-reverse'}`}>
      <div className="lg:w-1/2">
        <div className="card overflow-hidden p-0 shadow-lg shadow-black/30">
          <img src={step.image} alt={step.alt} className="w-full" loading="lazy" />
        </div>
      </div>
      <div className="lg:w-1/2">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent title-cine text-xl text-white">{index + 1}</span>
          <h3 className="title-ko text-xl">{step.title}</h3>
        </div>
        <p className="mt-4 leading-relaxed text-muted">{step.body}</p>
        <ul className="mt-4 space-y-2">
          {step.points.map((point) => (
            <li key={point} className="flex items-start gap-2 text-sm text-muted">
              <FontAwesomeIcon icon={faCircleCheck} className="mt-0.5 shrink-0 text-mint" />
              {point}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <div className="space-y-3">
      {FAQS.map((faq, i) => (
        <div key={faq.q} className="card overflow-hidden p-0">
          <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left">
            <span className="flex items-center gap-3 font-semibold">
              <FontAwesomeIcon icon={faCircleQuestion} className="shrink-0 text-gold" />
              {faq.q}
            </span>
            <FontAwesomeIcon icon={faChevronDown} className={`shrink-0 text-muted transition ${open === i ? 'rotate-180' : ''}`} />
          </button>
          {open === i && <p className="border-t border-line px-5 py-4 text-sm leading-relaxed text-muted">{faq.a}</p>}
        </div>
      ))}
    </div>
  )
}

export default function Guide() {
  return (
    <div className="space-y-20 animate-fade-up">
      {/* 히어로 */}
      <section className="pt-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-accent">
          <FontAwesomeIcon icon={faGraduationCap} className="mr-1.5" />USER GUIDE
        </p>
        <h1 className="title-ko mt-3 text-3xl sm:text-5xl">처음이어도, 3분이면 충분합니다</h1>
        <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-muted">
          movpick은 CGV · 메가박스 · 롯데시네마의 상영 시간표를 RPA로 자동 동기화하고,
          명당 자리에 취소표가 생기는 순간 실시간으로 알려주는 서비스입니다.
          설치 없이 체험 계정 하나로 모든 기능을 사용해 볼 수 있습니다.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/login" className="btn-primary">
            <FontAwesomeIcon icon={faBolt} /> 지금 바로 체험하기
          </Link>
          <a href="#video" className="btn-ghost">
            <FontAwesomeIcon icon={faPlay} /> 데모 영상 보기
          </a>
        </div>
        <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="가이드 목차">
          {[
            ['#video', '데모 영상'],
            ['#quickstart', '3분 빠른 시작'],
            ['#how-it-works', '작동 원리'],
            ['#engineering', '기술 하이라이트'],
            ['#faq', 'FAQ'],
          ].map(([href, label]) => (
            <a key={href} href={href} className="chip text-muted transition hover:border-accent hover:text-accent">
              {label}
            </a>
          ))}
        </nav>
      </section>

      <VideoSection />

      {/* 3분 빠른 시작 */}
      <section id="quickstart" className="scroll-mt-24">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-gold">Quick Start</p>
          <h2 className="title-ko mt-2 text-2xl sm:text-3xl">3분 빠른 시작</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted">로그인부터 명당 자리 감시까지, 네 단계면 끝납니다.</p>
        </div>
        <div className="space-y-14">
          {QUICK_STEPS.map((step, i) => (
            <StepCard key={step.title} step={step} index={i} />
          ))}
        </div>
      </section>

      {/* 작동 원리 */}
      <section id="how-it-works" className="scroll-mt-24">
        <div className="card border-line bg-surface-2/60 p-8 sm:p-10">
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-accent">How It Works</p>
            <h2 className="title-ko mt-2 text-2xl sm:text-3xl">극장 사이트에서 내 알림까지, 다섯 단계</h2>
          </div>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {PIPELINE.map((step, i) => (
              <li key={step.label} className="relative rounded-2xl border border-line bg-surface p-5 text-center">
                <span className="title-cine absolute left-3 top-3 text-sm text-accent">{String(i + 1).padStart(2, '0')}</span>
                <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-accent/15 text-xl text-accent">
                  <FontAwesomeIcon icon={step.icon} />
                </span>
                <p className="mt-3 font-semibold">{step.label}</p>
                <p className="mt-1 text-xs text-muted">{step.desc}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-center text-sm leading-relaxed text-muted">
            수집된 데이터는 <strong className="text-gold">잔여석 수</strong>입니다 — 좌석 단위 배치와 명당 표시는 그 수치를 기반으로 한
            <strong className="text-gold"> 추정 모델</strong>이 만들고, 알림 대상은 사람이 직접 고릅니다.
          </p>
        </div>
      </section>

      {/* 기술 하이라이트 */}
      <section id="engineering" className="scroll-mt-24">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-sky">Engineering</p>
          <h2 className="title-ko mt-2 text-2xl sm:text-3xl">기술 하이라이트</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted">
            이 서비스는 프로토타입이 아니라 실제 배포 파이프라인 위에서 동작합니다. 화면 뒤에서 일어나는 일들입니다.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TECH_HIGHLIGHTS.map((item) => (
            <div key={item.title} className="card p-6">
              <span className="flex size-11 items-center justify-center rounded-xl bg-accent/15 text-lg text-accent">
                <FontAwesomeIcon icon={item.icon} />
              </span>
              <h3 className="mt-4 font-bold">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
            </div>
          ))}
        </div>
        <div className="card mt-6 flex flex-col items-center gap-4 border-gold/30 bg-gold-soft/40 p-6 text-center sm:flex-row sm:text-left">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-xl text-fg">
            <FontAwesomeIcon icon={faGithub} />
          </span>
          <div className="flex-1">
            <h3 className="font-bold">전체 소스 코드와 프로젝트 문서가 공개되어 있습니다</h3>
            <p className="mt-1 text-sm text-muted">
              저장소의 README와 docs/에 아키텍처, 배포 파이프라인, 트러블슈팅 기록까지 문서화되어 있습니다.
            </p>
          </div>
          <a href="https://github.com/fsclass-n/movpick" target="_blank" rel="noreferrer" className="btn-primary shrink-0">
            GitHub 저장소 <FontAwesomeIcon icon={faArrowRight} />
          </a>
        </div>
      </section>

      {/* 주의사항 + FAQ */}
      <section id="faq" className="scroll-mt-24">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-mint">FAQ</p>
          <h2 className="title-ko mt-2 text-2xl sm:text-3xl">자주 묻는 질문</h2>
        </div>
        <div className="card mb-6 flex items-start gap-3 border-gold/40 bg-gold-soft/30 p-5">
          <FontAwesomeIcon icon={faTriangleExclamation} className="mt-0.5 shrink-0 text-gold" />
          <div className="text-sm leading-relaxed text-fg/90">
            <strong className="font-semibold">데모 데이터 안내</strong> — 좌석 단위 배치는 잔여석 수 기반 <strong>추정값</strong>이며,
            취소표 알림 이벤트는 기본 설정에서 <strong>시뮬레이션</strong>으로 생성됩니다.
            <span className="text-gold">DEMO</span> 배지가 붙은 회차는 실제 상영 정보가 아닌 데모 데이터입니다.
          </div>
        </div>
        <Faq />
      </section>

      {/* 마무리 CTA */}
      <section className="card border-line bg-surface-2/60 p-10 text-center">
        <FontAwesomeIcon icon={faTicket} className="text-3xl text-accent" />
        <h2 className="title-ko mt-4 text-2xl sm:text-3xl">이제 직접 해볼 차례입니다</h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted">
          체험 계정으로 로그인하고 보고 싶은 영화의 명당 자리를 감시해 보세요. 취소표가 생기는 순간, 가장 먼저 알려드립니다.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link to="/login" className="btn-primary">
            <FontAwesomeIcon icon={faBolt} /> 체험 시작하기
          </Link>
          <Link to="/" className="btn-ghost">
            <FontAwesomeIcon icon={faMagnifyingGlass} /> 상영작 둘러보기
          </Link>
        </div>
      </section>
    </div>
  )
}
