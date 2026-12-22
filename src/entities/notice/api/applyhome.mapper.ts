import { REGIONS, type Notice, type Period, type RankPeriod, type Region } from '../model/notice.ts'
import type { HouseType } from '../model/notice.size.ts'
import type { AptRow, AptTypeRow, RemndrRow, UrbtyRow, UrbtyTypeRow } from './applyhome.schema.ts'

const APPLYHOME = 'https://www.applyhome.co.kr'

// 'YYYYMMDD' 로 오는 경우도 'YYYY-MM-DD' 로 맞춤
const date = (v: string | null): string | null => {
  if (!v) return null
  const d = v.replace(/\D/g, '')
  return d.length === 8 ? `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}` : null
}

const period = (start: string | null, end: string | null): Period | null => {
  const s = date(start)
  const e = date(end) ?? s
  return s && e ? { start: s, end: e } : null
}

// 공급지역명이 비면 주소 앞부분으로 (경기도 → 경기, 서울특별시 → 서울, 충청북도 → 충북)
const ADDRESS_PREFIX: Record<string, Region> = {
  충청북도: '충북',
  충청남도: '충남',
  전라북도: '전북',
  전북특별자치도: '전북',
  전라남도: '전남',
  경상북도: '경북',
  경상남도: '경남',
}
// 광주·전남 통합으로 주소가 '전남광주통합특별시'로 오는 공고(2026-12 운영 응답): 옛 광주광역시 자치구면 광주, 그 밖은 전남
const MERGED_GWANGJU = '전남광주통합특별시'
const GWANGJU_GU = ['동구', '서구', '남구', '북구', '광산구']

const regionOf = (name: string | null, address: string): Region | null => {
  const found = REGIONS.find((r) => r === name)
  if (found) return found
  const [head = '', second = ''] = address.split(' ')
  if (head === MERGED_GWANGJU) return GWANGJU_GU.includes(second) ? '광주' : '전남'
  return ADDRESS_PREFIX[head] ?? REGIONS.find((r) => head.startsWith(r)) ?? null
}

type Common = AptRow | UrbtyRow | RemndrRow

const base = (r: Common) => {
  const address = r.HSSPLY_ADRES ?? ''
  return {
    id: `${r.HOUSE_MANAGE_NO}-${r.PBLANC_NO}`,
    name: r.HOUSE_NM,
    detailType: r.HOUSE_DTL_SECD_NM ?? r.HOUSE_SECD_NM,
    region: regionOf(r.SUBSCRPT_AREA_CODE_NM, address),
    address,
    households: r.TOT_SUPLY_HSHLDCO,
    announcedOn: date(r.RCRIT_PBLANC_DE) ?? r.RCRIT_PBLANC_DE,
    winnersOn: date(r.PRZWNER_PRESNATN_DE),
    size: null,
    url: r.PBLANC_URL ?? r.HMPG_ADRES ?? APPLYHOME,
  }
}

// 스프레드는 base 가 만든 새 객체에만 씀. 행(row)은 그대로 내보내지 않음
const aptRanks = (r: AptRow): RankPeriod[] =>
  (
    [
      [1, 'local', r.GNRL_RNK1_CRSPAREA_RCPTDE, r.GNRL_RNK1_CRSPAREA_ENDDE],
      [1, 'gg', r.GNRL_RNK1_ETC_GG_RCPTDE, r.GNRL_RNK1_ETC_GG_ENDDE],
      [1, 'etc', r.GNRL_RNK1_ETC_AREA_RCPTDE, r.GNRL_RNK1_ETC_AREA_ENDDE],
      [2, 'local', r.GNRL_RNK2_CRSPAREA_RCPTDE, r.GNRL_RNK2_CRSPAREA_ENDDE],
      [2, 'gg', r.GNRL_RNK2_ETC_GG_RCPTDE, r.GNRL_RNK2_ETC_GG_ENDDE],
      [2, 'etc', r.GNRL_RNK2_ETC_AREA_RCPTDE, r.GNRL_RNK2_ETC_AREA_ENDDE],
    ] as const
  ).flatMap(([rank, area, s, e]) => {
    const p = period(s, e)
    return p ? [{ rank, area, period: p }] : []
  })

export const fromApt = (r: AptRow): Notice => ({
  ...base(r),
  kind: 'APT',
  special: period(r.SPSPLY_RCEPT_BGNDE, r.SPSPLY_RCEPT_ENDDE),
  general: period(r.RCEPT_BGNDE, r.RCEPT_ENDDE),
  ranks: aptRanks(r),
})

export const fromUrbty = (r: UrbtyRow): Notice => ({
  ...base(r),
  kind: 'URBTY',
  ranks: [],
  special: null,
  general: period(r.SUBSCRPT_RCEPT_BGNDE, r.SUBSCRPT_RCEPT_ENDDE),
})

export const fromRemndr = (r: RemndrRow): Notice => ({
  ...base(r),
  kind: 'REMNDR',
  ranks: [],
  special: period(r.SPSPLY_RCEPT_BGNDE, r.SPSPLY_RCEPT_ENDDE),
  general:
    period(r.SUBSCRPT_RCEPT_BGNDE, r.SUBSCRPT_RCEPT_ENDDE) ??
    period(r.GNRL_RCEPT_BGNDE, r.GNRL_RCEPT_ENDDE),
})

const leadingNumber = (v: string) => {
  const n = Number.parseFloat(v)
  return Number.isFinite(n) ? n : null
}

export const typeFromApt = (r: AptTypeRow): HouseType => ({
  area: leadingNumber(r.HOUSE_TY),
  price: r.LTTOT_TOP_AMOUNT,
})
export const typeFromUrbty = (r: UrbtyTypeRow): HouseType => ({
  area: r.EXCLUSE_AR,
  price: r.SUPLY_AMOUNT,
})
