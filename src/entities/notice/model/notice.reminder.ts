import type { Notice } from './notice.ts'
import { rankRows } from './notice.ranks.ts'

/** evening: 전날 18시에 '내일' 알림, morning: 당일 8시에 '오늘' 알림 */
export type ReminderSlot = 'evening' | 'morning'

/** 공고의 주요 날짜. 같은 날짜는 이름을 합침 ('특별공급·1순위') */
export const keyDates = (n: Notice): { date: string; label: string }[] => {
  const events: { date: string; label: string }[] = []
  if (n.special) events.push({ date: n.special.start, label: '특별공급' })
  if (n.ranks.length > 0)
    for (const r of rankRows(n.ranks)) events.push({ date: r.period.start, label: r.label })
  else if (n.general)
    events.push({ date: n.general.start, label: n.kind === 'APT' ? '일반공급' : '청약 접수' })
  if (n.winnersOn) events.push({ date: n.winnersOn, label: '당첨자 발표' })

  const byDate = new Map<string, string[]>()
  for (const e of events) byDate.set(e.date, [...(byDate.get(e.date) ?? []), e.label])
  return [...byDate]
    .map(([date, labels]) => ({ date, label: labels.join('·') }))
    .sort((a, b) => a.date.localeCompare(b.date))
}

/** date 에 일정이 있는 공고와 그 일정 이름 */
export const remindersOn = (list: Notice[], date: string): { notice: Notice; label: string }[] =>
  list.flatMap((notice) =>
    keyDates(notice)
      .filter((k) => k.date === date)
      .map((k) => ({ notice, label: k.label })),
  )

/** 기기 하나에 보낼 알림 1건 */
export const reminderMessage = (items: { notice: Notice; label: string }[], slot: ReminderSlot) => {
  const [first, ...rest] = items
  return {
    title: slot === 'evening' ? '내일 청약 일정이 있어요' : '오늘 청약 일정이 있어요',
    body: `${first.notice.name} ${first.label}${rest.length ? ` 외 ${rest.length}건` : ''}`,
    url: '/',
  }
}
