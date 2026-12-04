import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBolt, faCalendarDays, faChevronDown, faCircleInfo, faCouch, faFilm, faFire, faLocationDot, faMagnifyingGlass, faRankingStar, faRotate, faThumbsUp,
} from '@fortawesome/free-solid-svg-icons'
import { Spinner } from '../components/Guards'
import Poster from '../components/Poster'
import { useRealtimeEvent } from '../context/RealtimeContext'
import { useToast } from '../context/ToastContext'
import { api } from '../lib/api'
import { CHAINS, RATINGS, REGIONS, fmtDateTime, fmtTime, pct, ratingKey, ratingTone, shortRating, toDateParam } from '../lib/format'

const DAYS = [0, 1].map((offset) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return { offset, param: toDateParam(d), label: offset === 0 ? '오늘' : '내일', sub: `${d.getMonth() + 1}.${d.getDate()}` }
})
const MAX_DAY = toDateParam(new Date(Date.now() + 6 * 864e5))

// 순위 기준: 수집 시점의 잔여석으로 계산 (예매 좌석 = 총 좌석 - 잔여석)
const SORTS = {
  recommend: { label: '추천순', icon: faThumbsUp, score: (m) => m.showtimes.length * (0.5 + m.rate) },
  popular: { label: '인기 순위', icon: faFire, score: (m) => m.sold, hint: '예매된 좌석 수가 많은 순' },
  rate: { label: '예매율 순위', icon: faRankingStar, score: (m) => m.rate, hint: '예매 좌석 ÷ 전체 좌석 비율이 높은 순' },
}
const RANK_TONES = ['bg-gold text-ink', 'bg-fg/85 text-ink', 'bg-orange-400 text-ink']

function SeatPill({ st }) {
  const ratio = st.available_seats / Math.max(1, st.total_seats)
  const tone = st.available_seats === 0 ? 'text-muted line-through' : ratio < 0.15 ? 'text-accent' : ratio < 0.4 ? 'text-gold' : 'text-mint'
  return (
    <Link to={`/showtimes/${st.id}`} className="group rounded-xl border border-line bg-surface-2 px-3 py-2 transition hover:-translate-y-0.5 hover:border-accent">
      <p className="title-cine text-xl leading-none group-hover:text-accent">{fmtTime(st.start_at)}</p>
      <p className={`mt-1 text-[11px] font-medium ${tone}`}>
        <FontAwesomeIcon icon={faCouch} className="mr-1" />{st.available_seats}/{st.total_seats}
      </p>
      <p className="mt-0.5 max-w-24 truncate text-[10px] text-muted">{st.source !== 'real' && <span className="mr-1 font-semibold text-gold/80">DEMO</span>}{st.screen}</p>
    </Link>
  )
}

function MovieCard({ movie, rank }) {
  const [open, setOpen] = useState(false)
  const byTheater = useMemo(() => {
    const m = new Map()
    movie.showtimes.forEach((s) => m.set(s.theater, [...(m.get(s.theater) || []), s]))
    return [...m.entries()]
  }, [movie.showtimes])
  return (
    <article className="card overflow-hidden animate-fade-up">
      <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-stretch gap-4 p-4 text-left">
        <div className="relative shrink-0">
          <Poster url={movie.poster} title={movie.title} className="aspect-[2/3] w-20 rounded-lg sm:w-24" />
          {rank && (
            <span className={`title-cine absolute -left-2 -top-2 grid size-8 place-items-center rounded-full text-lg shadow-lg shadow-black/40 ${RANK_TONES[rank - 1] || 'bg-surface-2 text-fg ring-1 ring-line'}`}
              aria-label={`${rank}위`}>{rank}</span>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start gap-2">
            {movie.rating && <span className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ${ratingTone(movie.rating)}`}>{shortRating(movie.rating)}</span>}
            <h3 className="title-ko text-lg leading-snug sm:text-xl">{movie.title}</h3>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {movie.chains.map((c) => (
              <span key={c} className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: `${CHAINS[c]?.color}26`, color: CHAINS[c]?.color }}>{CHAINS[c]?.label || c}</span>
            ))}
            <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[10px] text-muted">{movie.showtimes.length}회차</span>
          </div>
          <div className="mt-auto pt-3">
            <div className="flex justify-between text-xs text-muted">
              <span>예매율 <span className="font-semibold text-gold">{pct(movie.rate)}</span></span>
              <span>예매 <span className="font-semibold text-fg">{movie.sold.toLocaleString()}</span>석</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-2">
              <div className="h-full rounded-full bg-gradient-to-r from-accent to-gold" style={{ width: `${Math.max(3, movie.rate * 100)}%` }} />
            </div>
          </div>
        </div>
        <FontAwesomeIcon icon={faChevronDown} className={`mt-1 text-muted transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="space-y-4 border-t border-line px-4 py-4">
          {byTheater.map(([theater, list]) => (
            <div key={theater}>
              <p className="mb-2 text-xs font-semibold text-muted"><FontAwesomeIcon icon={faLocationDot} className="mr-1.5 text-accent" />{theater}</p>
              <div className="flex flex-wrap gap-2">{list.map((s) => <SeatPill key={s.id} st={s} />)}</div>
            </div>
          ))}
        </div>
      )}
    </article>
  )
}

export default function Home() {
  const [params, setParams] = useSearchParams()
  const toast = useToast()
  const [day, setDay] = useState(DAYS[0].param)
  const [chain, setChain] = useState('')
  const [region, setRegion] = useState('')
  const [district, setDistrict] = useState('')
  const [age, setAge] = useState('')
  const [sort, setSort] = useState('recommend')
  const [q, setQ] = useState(params.get('q') || '')
  const [shows, setShows] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => setQ(params.get('q') || ''), [params])

  const latest = useRef(0)
  const load = useCallback(() => {
    // 필터를 빠르게 바꾸면 이전 요청이 늦게 도착해 결과를 덮어쓸 수 있으므로 마지막 요청의 응답만 반영
    const id = ++latest.current
    setError(null)
    return api('/api/showtimes', { query: { date: day, chain, region } })
      .then((rows) => id === latest.current && setShows(rows))
      .catch((e) => id === latest.current && setError(e.message))
  }, [day, chain, region])
  useEffect(() => { setShows(null); load() }, [load])

  useRealtimeEvent('seat_update', (m) =>
    setShows((list) => list?.map((s) => (s.id === m.showtime_id ? { ...s, available_seats: m.available_seats } : s))))
  useRealtimeEvent('crawl_finished', () => { load(); toast.info('RPA 동기화 완료 · 상영 시간표가 갱신되었습니다.') })

  const pickRegion = (k) => { setRegion(k); setDistrict('') }

  // 세부 지역(서울 구 · 경기 시) 칩: 현재 날짜 · 체인 조건에서 상영 회차가 있는 곳만 회차 수와 함께 표시
  const districts = useMemo(() => {
    if (!region || !shows) return []
    const counts = new Map()
    shows.forEach((s) => s.district && counts.set(s.district, (counts.get(s.district) || 0) + 1))
    if (district && !counts.has(district)) counts.set(district, 0)
    return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b, 'ko'))
  }, [region, shows, district])

  const movies = useMemo(() => {
    if (!shows) return []
    const needle = q.trim().toLowerCase()
    const map = new Map()
    shows
      .filter((s) => !district || s.district === district)
      .filter((s) => !age || ratingKey(s.rating) === age)
      .filter((s) => !needle || s.movie_title.toLowerCase().includes(needle) || s.theater.toLowerCase().includes(needle))
      .forEach((s) => {
        const m = map.get(s.movie_title) || { title: s.movie_title, rating: s.rating, poster: null, chains: new Set(), showtimes: [], total: 0, avail: 0 }
        m.poster ||= s.poster_url
        m.chains.add(s.chain)
        m.showtimes.push(s)
        m.total += s.total_seats
        m.avail += s.available_seats
        map.set(s.movie_title, m)
      })
    return [...map.values()]
      .map((m) => ({ ...m, chains: [...m.chains], sold: m.total - m.avail, rate: 1 - m.avail / Math.max(1, m.total) }))
      .map((m) => ({ ...m, real: m.showtimes.some((s) => s.source === 'real') }))
      // 실데이터 영화를 데모 데이터보다 항상 앞에 둔다 (순위는 실데이터끼리 비교)
      .sort((a, b) => (b.real - a.real) || SORTS[sort].score(b) - SORTS[sort].score(a) || b.sold - a.sold)
  }, [shows, q, district, age, sort])

  // 연령 구분 칩: 현재 조건(등급 제외)에서 등급별 영화 수
  const ageCounts = useMemo(() => {
    const titles = {}
    shows?.filter((s) => !district || s.district === district)
      .forEach((s) => (titles[ratingKey(s.rating)] ||= new Set()).add(s.movie_title))
    return Object.fromEntries(Object.entries(titles).map(([k, v]) => [k, v.size]))
  }, [shows, district])
  const ranked = sort !== 'recommend'
  const anyReal = movies.some((m) => m.real)

  const live = shows?.filter((s) => s.source === 'real').length ?? 0
  const lastSync = shows?.reduce((t, s) => (s.updated_at > t ? s.updated_at : t), '')

  return (
    <div>
      <section className="animate-fade-up">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-accent"><FontAwesomeIcon icon={faBolt} className="mr-1.5" />RPA SYNCED SHOWTIMES</p>
        <h1 className="title-ko mt-2 text-3xl sm:text-4xl">지금 예매 가능한 상영작</h1>
        <p className="mt-2 text-sm text-muted">
          {shows ? <>총 {shows.length}회차 · 실시간 수집 {live}회차{shows.length > live && <> · 데모 {shows.length - live}회차</>} · 마지막 동기화 {fmtDateTime(lastSync)}</> : '상영 시간표를 불러오는 중…'}
        </p>
      </section>

      <section className="sticky top-16 z-20 -mx-5 mt-6 border-b border-line bg-ink/85 px-5 py-3 backdrop-blur-xl sm:mx-0 sm:rounded-2xl sm:border sm:px-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {DAYS.map((d) => (
              <button key={d.param} onClick={() => setDay(d.param)} className={`chip ${day === d.param ? 'border-accent bg-accent-soft text-accent' : 'text-muted hover:text-fg'}`}>
                {d.label} <span className="opacity-70">{d.sub}</span>
              </button>
            ))}
            <label className="relative">
              <FontAwesomeIcon icon={faCalendarDays} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted" />
              <input type="date" value={day} min={DAYS[0].param} max={MAX_DAY} onChange={(e) => e.target.value && setDay(e.target.value)}
                className="input w-40 py-1.5 pl-9 text-xs" aria-label="상영 날짜 선택" />
            </label>
            <span className="mx-1 hidden h-5 w-px bg-line sm:block" />
            {[['', '전체'], ...Object.entries(REGIONS)].map(([k, label]) => (
              <button key={k || 'all'} onClick={() => pickRegion(k)} aria-pressed={region === k}
                className={`chip ${region === k ? 'border-accent bg-accent-soft text-accent' : 'text-muted hover:text-fg'}`}>
                {k && <FontAwesomeIcon icon={faLocationDot} className="text-[10px]" />}{label}
              </button>
            ))}
          </div>
          <div className="scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-0.5">
            {[['', '전체'], ...Object.entries(CHAINS).map(([k, v]) => [k, v.label])].map(([k, label]) => (
              <button key={k || 'all'} onClick={() => setChain(k)} className={`chip shrink-0 ${chain === k ? 'border-fg/60 bg-surface-2 text-fg' : 'text-muted hover:text-fg'}`}>
                {k && <span className="size-2 rounded-full" style={{ background: CHAINS[k].color }} />}{label}
              </button>
            ))}
          </div>
          <div className="relative lg:ml-auto lg:w-72">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted" />
            <input value={q} onChange={(e) => { setQ(e.target.value); setParams(e.target.value ? { q: e.target.value } : {}, { replace: true }) }}
              placeholder="영화 · 극장 검색" className="input py-2.5 pl-10" aria-label="영화 또는 극장 검색" />
          </div>
        </div>
        {region && (
          <div className="mt-3 flex items-center gap-2 sm:items-start border-t border-line pt-3">
            <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-muted sm:pt-1.5">세부 지역</span>
            <div className="scrollbar-none -mx-1 flex min-w-0 gap-1.5 overflow-x-auto px-1 pb-0.5 sm:flex-wrap sm:overflow-visible" role="group" aria-label={`${REGIONS[region]} 세부 지역 선택`}>
              {[['', `${REGIONS[region]} 전체`, shows?.length], ...districts.map(([d, n]) => [d, d, n])].map(([d, label, n]) => (
                <button key={d || 'all'} onClick={() => setDistrict(d)} aria-pressed={district === d}
                  className={`chip shrink-0 py-1 ${district === d ? 'border-accent bg-accent-soft text-accent' : 'text-muted hover:text-fg'}`}>
                  {label}{n != null && <span className="opacity-60">{n}</span>}
                </button>
              ))}
              {shows && districts.length === 0 && <span className="text-xs text-muted/70">상영 회차가 있는 지역이 없습니다.</span>}
            </div>
          </div>
        )}
      </section>

      <section className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="scrollbar-none -mx-1 flex items-center gap-1.5 overflow-x-auto px-1" role="group" aria-label="연령 구분">
          <span className="mr-1 shrink-0 text-xs font-semibold text-muted">연령 구분</span>
          {[['', '전체'], ...Object.keys(RATINGS).map((k) => [k, k])].map(([k, label]) => (
            <button key={k || 'all'} onClick={() => setAge(k)} aria-pressed={age === k} title={k ? RATINGS[k] : '모든 등급'}
              className={`chip shrink-0 py-1 ${age === k ? 'border-accent bg-accent-soft text-accent' : 'text-muted hover:text-fg'}`}>
              {k && <span className={`rounded px-1 text-[10px] font-bold ${ratingTone(k)}`}>{label}</span>}
              {!k && label}
              {shows && <span className="opacity-60">{k ? ageCounts[k] || 0 : Object.values(ageCounts).reduce((a, b) => a + b, 0)}</span>}
            </button>
          ))}
        </div>
        <div className="flex shrink-0 rounded-xl border border-line bg-surface-2 p-1" role="tablist" aria-label="정렬 기준">
          {Object.entries(SORTS).map(([k, v]) => (
            <button key={k} role="tab" aria-selected={sort === k} onClick={() => setSort(k)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:flex-none ${sort === k ? 'bg-accent text-white shadow' : 'text-muted hover:text-fg'}`}>
              <FontAwesomeIcon icon={v.icon} />{v.label}
            </button>
          ))}
        </div>
      </section>
      {ranked && shows && (
        <p className="mt-2 text-xs text-muted">
          <FontAwesomeIcon icon={faCircleInfo} className="mr-1" />{SORTS[sort].hint} · 선택한 날짜 · 지역 · 체인 기준, 수집 시점의 잔여석으로 계산합니다. 영화관 공식 박스오피스 순위는 예매율과 사전예매(미개봉작)까지 합산하므로 이 순위와 다를 수 있습니다.
          {anyReal && movies.some((m) => !m.real) && ' 데모 데이터 영화는 순위에서 제외하고 뒤에 표시합니다.'}
        </p>
      )}

      <section className="mt-4">
        {error ? (
          <div className="card p-10 text-center">
            <p className="text-sm text-muted">{error}</p>
            <button onClick={load} className="btn-ghost mt-4"><FontAwesomeIcon icon={faRotate} /> 다시 시도</button>
          </div>
        ) : !shows ? <Spinner label="상영 시간표 동기화 데이터를 불러오는 중" /> : movies.length === 0 ? (
          <div className="card p-12 text-center text-muted">
            <FontAwesomeIcon icon={faFilm} size="2x" />
            <p className="mt-3 text-sm">조건에 맞는 상영 회차가 없습니다.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {movies.map((m, i) => <MovieCard key={m.title} movie={m} rank={ranked && (m.real || !anyReal) ? i + 1 : null} />)}
          </div>
        )}
      </section>
    </div>
  )
}
