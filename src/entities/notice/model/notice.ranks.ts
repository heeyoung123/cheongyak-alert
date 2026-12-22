import type { Period, RankPeriod } from './notice.ts'

const AREA_LABEL = { local: '해당지역', gg: '경기', etc: '기타지역' } as const

const same = (a: Period, b: Period) => a.start === b.start && a.end === b.end

/**
 * 카드에 보여 줄 순위별 줄. 한 순위 안에서 지역마다 날짜가 같으면 '1순위' 한 줄로,
 * 다르면 같은 날짜끼리 묶어 '1순위 경기·기타지역' 처럼 나눔
 */
export const rankRows = (ranks: RankPeriod[]): { label: string; period: Period }[] =>
  ([1, 2] as const).flatMap((rank) => {
    const rows = ranks.filter((r) => r.rank === rank)
    if (rows.length === 0) return []
    if (rows.every((r) => same(r.period, rows[0].period)))
      return [{ label: `${rank}순위`, period: rows[0].period }]
    const groups: { areas: string[]; period: Period }[] = []
    for (const r of rows) {
      const g = groups.find((x) => same(x.period, r.period))
      if (g) g.areas.push(AREA_LABEL[r.area])
      else groups.push({ areas: [AREA_LABEL[r.area]], period: r.period })
    }
    return groups.map((g) => ({ label: `${rank}순위 ${g.areas.join('·')}`, period: g.period }))
  })
