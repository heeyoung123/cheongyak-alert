// 청약홈 공급지역명 그대로 (SUBSCRPT_AREA_CODE_NM)
export const REGIONS = [
  '서울',
  '인천',
  '경기',
  '부산',
  '대구',
  '광주',
  '대전',
  '울산',
  '세종',
  '강원',
  '충북',
  '충남',
  '전북',
  '전남',
  '경북',
  '경남',
  '제주',
] as const
export type Region = (typeof REGIONS)[number]

// 청약홈 API 하나가 한 종류. 화면 문구도 여기서만 정함
export const NOTICE_KINDS = {
  APT: 'APT 분양',
  URBTY: '오피스텔·도시형·민간임대',
  REMNDR: '무순위·잔여세대',
} as const
export type NoticeKind = keyof typeof NOTICE_KINDS

export interface Period {
  start: string // YYYY-MM-DD
  end: string
}

/** 주택형 요약. 면적은 전용㎡, 금액은 만원 */
export interface NoticeSize {
  minArea: number
  maxArea: number
  topPrice: number | null
}

/** APT 일반공급 순위별 접수일. area: 해당지역 / 경기 / 기타지역 */
export interface RankPeriod {
  rank: 1 | 2
  area: 'local' | 'gg' | 'etc'
  period: Period
}

/** 화면에 내보내는 공고. 청약홈 응답 필드는 mapper 밖으로 나가지 않음 */
export interface Notice {
  id: string // 주택관리번호-공고번호
  kind: NoticeKind
  name: string
  detailType: string | null // 민영·국민, 오피스텔 등
  region: Region | null
  address: string
  households: number | null
  announcedOn: string // 모집공고일
  special: Period | null // 특별공급 접수
  general: Period | null // 일반공급(또는 청약) 접수
  ranks: RankPeriod[] // APT 순위별 접수일 (없으면 빈 배열)
  winnersOn: string | null // 당첨자 발표일
  size: NoticeSize | null // 주택형 요약 (목록에 나갈 때만 채움)
  url: string
}

export interface NoticeFilter {
  regions: Region[] // 비면 전체
  kinds: NoticeKind[] // 비면 전체
  keywords: string[] // 시군구. 주소 단어 중 이것으로 시작하는 게 있어야 함 (비면 전체). 예: 수원, 화성
}

export type NoticeStage = 'upcoming' | 'open' | 'closed'
