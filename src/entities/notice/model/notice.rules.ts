import type { Notice, NoticeFilter, NoticeStage } from './notice.ts'
import { normalizeAddress } from './notice.district.ts'

const firstStart = (n: Notice) => n.special?.start ?? n.general?.start ?? null
const lastEnd = (n: Notice) => n.general?.end ?? n.special?.end ?? null

/** 접수 예정 / 접수 중 / 마감. today 는 KST 날짜 */
export const stageOf = (n: Notice, today: string): NoticeStage => {
  const end = lastEnd(n)
  if (end && today > end) return 'closed'
  const start = firstStart(n)
  return start && today >= start ? 'open' : 'upcoming'
}

// 주소 단어의 앞부분으로 비교: '수원'은 '수원시'를 잡고, '서구'는 '달서구'를 잡지 않음
const addressHas = (address: string, keyword: string) => {
  const k = normalizeAddress(keyword)
  return normalizeAddress(address)
    .split(/\s+/)
    .some((w) => w.startsWith(k))
}

export const matchesFilter = (n: Notice, f: NoticeFilter): boolean =>
  (f.regions.length === 0 || (n.region !== null && f.regions.includes(n.region))) &&
  (f.kinds.length === 0 || f.kinds.includes(n.kind)) &&
  (f.keywords.length === 0 || f.keywords.some((k) => addressHas(n.address, k)))

/** 접수 중(마감 빠른 순) → 접수 예정(시작 빠른 순). 마감은 뺌. 같은 날짜는 id 순으로 고정 */
export const activeSorted = (list: Notice[], today: string): Notice[] => {
  const key = (n: Notice) =>
    stageOf(n, today) === 'open' ? `0${lastEnd(n)}` : `1${firstStart(n) ?? '9'}`
  return list
    .filter((n) => stageOf(n, today) !== 'closed')
    .sort((a, b) => key(a).localeCompare(key(b)) || a.id.localeCompare(b.id))
}

/** since 이후(포함) 모집공고가 난 공고. 매일 알림에서 "새 공고" 판별 */
export const announcedSince = (list: Notice[], since: string): Notice[] =>
  list.filter((n) => n.announcedOn >= since)

// 접수 일정이 공고일부터 보통 2~4주 안에 끝나서, 최근 60일 공고면 진행 중인 것을 모두 덮음
export const LOOKBACK_DAYS = 60
