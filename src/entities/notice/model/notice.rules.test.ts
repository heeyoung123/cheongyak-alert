import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Notice } from './notice.ts'
import { activeSorted, announcedSince, matchesFilter, stageOf } from './notice.rules.ts'

const make = (id: string, over: Partial<Notice> = {}): Notice => ({
  id,
  kind: 'APT',
  name: id,
  detailType: '민영',
  region: '경기',
  address: '경기도 수원시 1',
  households: 100,
  announcedOn: '2026-12-18',
  special: { start: '2026-12-29', end: '2026-12-29' },
  general: { start: '2026-12-30', end: '2026-12-31' },
  winnersOn: null,
  size: null,
  ranks: [],
  url: 'https://www.applyhome.co.kr',
  ...over,
})

test('단계: 특별공급 시작 전은 예정, 시작부터 일반 마감일까지 접수 중, 그 다음날부터 마감', () => {
  const n = make('a')
  assert.equal(stageOf(n, '2026-12-28'), 'upcoming')
  assert.equal(stageOf(n, '2026-12-29'), 'open')
  assert.equal(stageOf(n, '2026-12-31'), 'open')
  assert.equal(stageOf(n, '2027-01-01'), 'closed')
  assert.equal(stageOf(make('b', { special: null, general: null }), '2027-01-01'), 'upcoming')
})

test('필터: 빈 목록은 전체, 지역·종류·시군 키워드는 모두 맞아야 함', () => {
  const n = make('a')
  assert.ok(matchesFilter(n, { regions: [], kinds: [], keywords: [] }))
  assert.ok(matchesFilter(n, { regions: ['경기'], kinds: ['APT'], keywords: ['화성', '수원'] }))
  assert.ok(!matchesFilter(n, { regions: ['서울'], kinds: [], keywords: [] }))
  assert.ok(!matchesFilter(n, { regions: [], kinds: ['URBTY'], keywords: [] }))
  assert.ok(!matchesFilter(n, { regions: [], kinds: [], keywords: ['화성'] }))
  // '화성시' 로 고른 조건이 '화성특례시' 주소도 잡음
  const hs = make('hs', { address: '경기도 화성특례시 봉담읍 1' })
  assert.ok(matchesFilter(hs, { regions: [], kinds: [], keywords: ['화성시'] }))
  // 시·군·구는 주소 단어의 앞부분으로 비교: '서구'는 '달서구'를, '동구'는 '남동구'를 잡지 않음
  const dalseo = make('ds', { region: '대구', address: '대구광역시 달서구 월성동 1' })
  assert.ok(!matchesFilter(dalseo, { regions: ['대구'], kinds: [], keywords: ['서구'] }))
  assert.ok(matchesFilter(dalseo, { regions: ['대구'], kinds: [], keywords: ['달서구'] }))
  const namdong = make('nd', { region: '인천', address: '인천광역시 남동구 구월동 1' })
  assert.ok(!matchesFilter(namdong, { regions: ['인천'], kinds: [], keywords: ['동구'] }))
  assert.ok(
    matchesFilter(make('dg', { region: '인천', address: '인천광역시 동구 송림동 1' }), {
      regions: ['인천'],
      kinds: [],
      keywords: ['동구'],
    }),
  )
  assert.ok(
    !matchesFilter(make('b', { region: null }), { regions: ['경기'], kinds: [], keywords: [] }),
  )
})

test('정렬: 접수 중(마감 빠른 순) 먼저, 예정(시작 빠른 순), 마감은 뺌', () => {
  const list = [
    make('late', { special: null, general: { start: '2027-01-10', end: '2027-01-11' } }),
    make('closed', { special: null, general: { start: '2026-12-01', end: '2026-12-02' } }),
    make('open2', { special: null, general: { start: '2026-12-20', end: '2026-12-26' } }),
    make('open1', { special: null, general: { start: '2026-12-21', end: '2026-12-23' } }),
    make('soon', { special: null, general: { start: '2026-12-24', end: '2026-12-24' } }),
  ]
  assert.deepEqual(
    activeSorted(list, '2026-12-22').map((n) => n.id),
    ['open1', 'open2', 'soon', 'late'],
  )
})

test('새 공고: since 당일 포함', () => {
  const list = [
    make('old', { announcedOn: '2026-12-20' }),
    make('new', { announcedOn: '2026-12-21' }),
  ]
  assert.deepEqual(
    announcedSince(list, '2026-12-21').map((n) => n.id),
    ['new'],
  )
})
