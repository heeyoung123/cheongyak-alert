import type { NoticeSize } from './notice.ts'

export interface HouseType {
  area: number | null // 전용㎡
  price: number | null // 만원
}

/** 주택형 목록 → 전용면적 범위와 최고 금액. 면적이 하나도 없으면 null */
export const summarizeTypes = (types: HouseType[]): NoticeSize | null => {
  const areas = types.map((t) => t.area).filter((a): a is number => a !== null && a > 0)
  if (areas.length === 0) return null
  const prices = types.map((t) => t.price).filter((p): p is number => p !== null && p > 0)
  return {
    minArea: Math.round(Math.min(...areas)),
    maxArea: Math.round(Math.max(...areas)),
    topPrice: prices.length ? Math.max(...prices) : null,
  }
}

/** 만원 → '6.2억' · '9,500만' · '12억' */
export const formatPrice = (manwon: number): string => {
  if (manwon < 10_000) return `${manwon.toLocaleString('ko-KR')}만`
  const eok = Math.round(manwon / 1_000) / 10
  return `${Number.isInteger(eok) ? eok : eok.toFixed(1)}억`
}

/** 카드 한 줄: '전용 59~84㎡ · 최고 6.2억' */
export const formatSize = (s: NoticeSize): string => {
  const area = s.minArea === s.maxArea ? `${s.minArea}㎡` : `${s.minArea}~${s.maxArea}㎡`
  return `전용 ${area}${s.topPrice !== null ? ` · 최고 ${formatPrice(s.topPrice)}` : ''}`
}
