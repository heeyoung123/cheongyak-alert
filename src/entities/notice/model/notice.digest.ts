import type { Notice } from './notice.ts'
import { stageOf } from './notice.rules.ts'

// 공고 뒤 며칠까지 '새 공고'로 알리는지. 하루 cron 이 한 번 빠져도 다음 날 잡히게 3일
export const NEW_WINDOW_DAYS = 3

const shiftDays = (s: string, n: number) => {
  const d = new Date(`${s}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** 알림 후보: 최근 NEW_WINDOW_DAYS 안에 공고가 났고 아직 마감 안 된 것 */
export const digestCandidates = (list: Notice[], today: string): Notice[] =>
  list.filter(
    (n) =>
      n.announcedOn >= shiftDays(today, -(NEW_WINDOW_DAYS - 1)) && stageOf(n, today) !== 'closed',
  )

const md = (s: string) => `${+s.slice(5, 7)}/${+s.slice(8, 10)}`

/** 기기 하나에 보낼 알림 1건. 접수가 가장 빠른 공고를 앞에 */
export const digestMessage = (list: Notice[]) => {
  const start = (n: Notice) => n.special?.start ?? n.general?.start ?? '9999-12-31'
  const [first, ...rest] = [...list].sort(
    (a, b) => start(a).localeCompare(start(b)) || a.id.localeCompare(b.id),
  )
  const when = first.special?.start ?? first.general?.start
  return {
    title: `새 청약 공고 ${list.length}건`,
    body: `${first.name}${rest.length ? ` 외 ${rest.length}건` : ''}${when ? ` · ${md(when)} 접수 시작` : ''}`,
    url: '/',
  }
}
