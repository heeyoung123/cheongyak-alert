import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fromApt, fromRemndr, fromUrbty, typeFromApt, typeFromUrbty } from './applyhome.mapper.ts'
import {
  aptRow,
  aptTypeRow,
  pageOf,
  remndrRow,
  urbtyRow,
  urbtyTypeRow,
} from './applyhome.schema.ts'

// 문서(data.go.kr 15098547) 필드로 만든 행
const aptRaw = {
  HOUSE_MANAGE_NO: 2026000123,
  PBLANC_NO: 2026000123,
  HOUSE_NM: '수원 OO 아파트',
  HOUSE_SECD_NM: 'APT',
  HOUSE_DTL_SECD_NM: '민영',
  SUBSCRPT_AREA_CODE_NM: '경기',
  HSSPLY_ADRES: '경기도 수원시 장안구 OO동 1',
  TOT_SUPLY_HSHLDCO: '512',
  RCRIT_PBLANC_DE: '2026-12-18',
  SPSPLY_RCEPT_BGNDE: '2026-12-29',
  SPSPLY_RCEPT_ENDDE: '2026-12-29',
  RCEPT_BGNDE: '2026-12-30',
  RCEPT_ENDDE: '2026-12-31',
  PRZWNER_PRESNATN_DE: '2027-01-07',
  HMPG_ADRES: 'https://example.com',
  CNSTRCT_ENTRPS_NM: '쓰지 않는 필드',
}

test('APT 행을 화면용 공고로 바꾸고, 쓰지 않는 필드는 내보내지 않음', () => {
  const n = fromApt(aptRow.parse(aptRaw))
  assert.deepEqual(n, {
    id: '2026000123-2026000123',
    kind: 'APT',
    name: '수원 OO 아파트',
    detailType: '민영',
    region: '경기',
    address: '경기도 수원시 장안구 OO동 1',
    households: 512,
    announcedOn: '2026-12-18',
    special: { start: '2026-12-29', end: '2026-12-29' },
    general: { start: '2026-12-30', end: '2026-12-31' },
    winnersOn: '2027-01-07',
    size: null,
    ranks: [],
    url: 'https://example.com',
  })
})

test('APT 실제 응답: 순위별 접수일은 _RCPTDE/_ENDDE 로 옴', () => {
  // 2026-12-22 운영 응답의 한 행에서 쓰는 필드만 옮김 (끝일 필드가 없으면 시작일과 같은 날)
  const n = fromApt(
    aptRow.parse({
      HOUSE_MANAGE_NO: '2026000999',
      PBLANC_NO: '2026000999',
      HOUSE_NM: '장안 솔렌시아 아파트',
      HOUSE_DTL_SECD_NM: '민영',
      SUBSCRPT_AREA_CODE_NM: '서울',
      HSSPLY_ADRES: '서울특별시 동대문구 장안동 1',
      RCRIT_PBLANC_DE: '2026-12-21',
      SPSPLY_RCEPT_BGNDE: '2026-12-31',
      RCEPT_BGNDE: '2026-12-31',
      RCEPT_ENDDE: '2027-01-06',
      GNRL_RNK1_CRSPAREA_RCPTDE: '2027-01-04',
      GNRL_RNK1_ETC_AREA_RCPTDE: '2027-01-05',
      GNRL_RNK2_CRSPAREA_RCPTDE: '2027-01-06',
    }),
  )
  assert.deepEqual(n.ranks, [
    { rank: 1, area: 'local', period: { start: '2027-01-04', end: '2027-01-04' } },
    { rank: 1, area: 'etc', period: { start: '2027-01-05', end: '2027-01-05' } },
    { rank: 2, area: 'local', period: { start: '2027-01-06', end: '2027-01-06' } },
  ])
})

test('빈 값·YYYYMMDD 날짜·공급지역명 없음도 처리', () => {
  const n = fromUrbty(
    urbtyRow.parse({
      HOUSE_MANAGE_NO: '1',
      PBLANC_NO: '2',
      HOUSE_NM: '오피스텔',
      HOUSE_SECD_NM: '오피스텔',
      HSSPLY_ADRES: '충청북도 청주시 1',
      RCRIT_PBLANC_DE: '2026-12-20',
      SUBSCRPT_RCEPT_BGNDE: '20261228',
      SUBSCRPT_RCEPT_ENDDE: '',
      TOT_SUPLY_HSHLDCO: null,
    }),
  )
  assert.equal(n.region, '충북')
  assert.deepEqual(n.general, { start: '2026-12-28', end: '2026-12-28' })
  assert.equal(n.households, null)
  assert.equal(n.url, 'https://www.applyhome.co.kr')
})

test("'전남광주통합특별시' 주소: 공급지역명이 비면 광주 자치구는 광주, 나머지는 전남", () => {
  const regionOf = (area: string | undefined, address: string) =>
    fromApt(aptRow.parse({ ...aptRaw, SUBSCRPT_AREA_CODE_NM: area, HSSPLY_ADRES: address })).region
  // 2026-12 운영 응답: 공급지역명 '광주'와 함께 옴
  assert.equal(regionOf('광주', '전남광주통합특별시 북구 용두동 296-1 번지 일원'), '광주')
  assert.equal(regionOf(undefined, '전남광주통합특별시 북구 용두동 1'), '광주')
  assert.equal(regionOf(undefined, '전남광주통합특별시 광산구 수완동 1'), '광주')
  assert.equal(regionOf(undefined, '전남광주통합특별시 순천시 조례동 1'), '전남')
  assert.equal(regionOf(undefined, '전남광주통합특별시 무안군 삼향읍 1'), '전남')
})

test('무순위는 일반 접수 필드를 씀', () => {
  const n = fromRemndr(
    remndrRow.parse({
      HOUSE_MANAGE_NO: '9',
      PBLANC_NO: '9',
      HOUSE_NM: '잔여세대',
      HSSPLY_ADRES: '서울특별시 강남구 1',
      RCRIT_PBLANC_DE: '2026-12-21',
      GNRL_RCEPT_BGNDE: '2026-12-24',
      GNRL_RCEPT_ENDDE: '2026-12-24',
    }),
  )
  assert.equal(n.region, '서울')
  assert.equal(n.kind, 'REMNDR')
  assert.equal(n.special, null)
})

test('무순위 실제 응답: 접수일은 SUBSCRPT_RCEPT_* 로 오고 GNRL_RCEPT_* 는 null', () => {
  // 2026-12-22 운영 응답의 한 행에서 쓰는 필드만 옮김
  const n = fromRemndr(
    remndrRow.parse({
      HOUSE_MANAGE_NO: '2026910330',
      PBLANC_NO: '2026910330',
      HOUSE_NM: '호반써밋 초량',
      HOUSE_SECD_NM: '무순위',
      SUBSCRPT_AREA_CODE_NM: '부산',
      HSSPLY_ADRES: '부산광역시 동구 초량3동 659번지 일원',
      TOT_SUPLY_HSHLDCO: 45,
      RCRIT_PBLANC_DE: '2026-12-21',
      SPSPLY_RCEPT_BGNDE: null,
      SPSPLY_RCEPT_ENDDE: null,
      GNRL_RCEPT_BGNDE: null,
      GNRL_RCEPT_ENDDE: null,
      SUBSCRPT_RCEPT_BGNDE: '2026-12-28',
      SUBSCRPT_RCEPT_ENDDE: '2026-12-28',
      PRZWNER_PRESNATN_DE: '2026-12-31',
      PBLANC_URL:
        'https://www.applyhome.co.kr/ai/aia/selectAPTRemndrLttotPblancDetailView.do?houseManageNo=2026910330&pblancNo=2026910330',
    }),
  )
  assert.deepEqual(n.general, { start: '2026-12-28', end: '2026-12-28' })
  assert.equal(n.special, null)
  assert.ok(n.url.includes('houseManageNo=2026910330'))
})

test('페이지 응답 모양이 다르면 검증에서 막힘', () => {
  assert.throws(() =>
    pageOf(aptRow).parse({ data: [{ HOUSE_NM: 'x' }], matchCount: 1, page: 1, perPage: 1 }),
  )
})

test('주택형 실제 응답: HOUSE_TY 앞 숫자가 전용면적, 금액은 만원 문자열', () => {
  // 2026-12-22 운영 응답 행
  assert.deepEqual(
    typeFromApt(aptTypeRow.parse({ HOUSE_TY: '084.9903C', LTTOT_TOP_AMOUNT: '45700' })),
    {
      area: 84.9903,
      price: 45700,
    },
  )
  assert.deepEqual(
    typeFromUrbty(urbtyTypeRow.parse({ EXCLUSE_AR: '35.8300', SUPLY_AMOUNT: '59520' })),
    {
      area: 35.83,
      price: 59520,
    },
  )
})
