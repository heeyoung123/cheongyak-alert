// 'YYYY-MM-DD' 날짜만 다룸. "하루"는 Asia/Seoul 기준
const DAY_MS = 86_400_000

export const todayKst = (now: Date): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)

const toDay = (s: string) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / DAY_MS

export const addDays = (s: string, n: number): string =>
  new Date((toDay(s) + n) * DAY_MS).toISOString().slice(0, 10)

export const diffDays = (from: string, to: string): number => toDay(to) - toDay(from)

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const

/** '2026-12-29' → '12월 29일 (화)' */
export const shortDate = (s: string): string =>
  `${+s.slice(5, 7)}월 ${+s.slice(8, 10)}일 (${WEEKDAYS[new Date(toDay(s) * DAY_MS).getUTCDay()]})`

/** 남은 일수 → 'D-3' · '오늘' · '2일 지남' */
export const dday = (d: number): string => (d === 0 ? '오늘' : d > 0 ? `D-${d}` : `${-d}일 지남`)
