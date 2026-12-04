export const CHAINS = {
  cgv: { label: 'CGV', color: '#ff3d57' },
  megabox: { label: '메가박스', color: '#8b5cf6' },
  lotte: { label: '롯데시네마', color: '#f97316' },
}

export const REGIONS = { seoul: '서울', gyeonggi: '경기' }

export const PASSWORD_RULES = [
  { id: 'len', label: '8자 이상', test: (v) => v.length >= 8 },
  { id: 'lower', label: '영문 소문자', test: (v) => /[a-z]/.test(v) },
  { id: 'upper', label: '영문 대문자', test: (v) => /[A-Z]/.test(v) },
  { id: 'digit', label: '숫자', test: (v) => /\d/.test(v) },
  { id: 'special', label: '특수문자', test: (v) => /[^A-Za-z0-9\s]/.test(v) },
  { id: 'space', label: '공백 없음', test: (v) => v.length > 0 && !/\s/.test(v) },
]
export const isValidPassword = (v) => PASSWORD_RULES.every((r) => r.test(v))
export const isValidEmail = (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)

const pad = (n) => String(n).padStart(2, '0')
export const toDateParam = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const fmtTime = (iso) => {
  const d = new Date(iso)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}
export const fmtDateTime = (iso) => {
  if (!iso) return '-'
  const d = new Date(iso)
  return `${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
export const pct = (v) => `${Math.round((v || 0) * 100)}%`
// 체인마다 표기가 다른 관람등급(15 · 15세이상관람가 · 청불 · 청소년관람불가 · 전체 …)을 ALL/12/15/19 로 정규화
export const ratingKey = (r = '') =>
  /18|19|청소년|청불|불가/.test(r || '') ? '19' : /15/.test(r || '') ? '15' : /12/.test(r || '') ? '12' : 'ALL'
export const RATINGS = { ALL: '전체관람가', 12: '12세 이상', 15: '15세 이상', 19: '청소년 관람불가' }
const RATING_TONES = {
  19: 'bg-red-500/20 text-red-300', 15: 'bg-orange-500/20 text-orange-300',
  12: 'bg-sky-500/20 text-sky-300', ALL: 'bg-emerald-500/20 text-emerald-300',
}
export const ratingTone = (r = '') => RATING_TONES[ratingKey(r)]
export const shortRating = (r = '') => ratingKey(r)
