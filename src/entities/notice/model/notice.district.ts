import type { Notice, Region } from './notice.ts'

// 같은 곳이 '화성시'와 '화성특례시'로 섞여 와서(2026-12 운영 응답) 특례시는 시로 맞춤
export const normalizeAddress = (address: string) => address.replace(/특례시/g, '시')

// 주소 두 번째 단어가 시·군·구 ('경기도 수원시 장안구' → 수원시, '서울특별시 강남구' → 강남구).
// 세종은 시·군·구가 없고, '검단신도시'·'검단지구' 같은 개발지구 이름은 행정구역이 아니라 null
export const districtOf = (address: string): string | null => {
  const [head, second] = normalizeAddress(address).trim().split(/\s+/)
  if (!second || head.startsWith('세종') || /(신도시|지구)$/.test(second)) return null
  return /^[가-힣]+(시|군|구)$/.test(second) ? second : null
}

/** 고른 시도의 시·군·구와 공고 수. 많은 순, 같으면 이름 순 */
export const districtsOf = (
  list: Notice[],
  regions: Region[],
): { name: string; count: number }[] => {
  const counts = new Map<string, number>()
  for (const n of list) {
    if (!n.region || !regions.includes(n.region)) continue
    const d = districtOf(n.address)
    if (d) counts.set(d, (counts.get(d) ?? 0) + 1)
  }
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}
