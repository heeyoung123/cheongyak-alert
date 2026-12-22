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
