import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Notice } from './notice.ts'
import { digestCandidates, digestMessage } from './notice.digest.ts'

const make = (id: string, over: Partial<Notice> = {}): Notice => ({
  id,
  kind: 'APT',
  name: id,
  detailType: null,
  region: '경기',
  address: '경기도 수원시 1',
  households: null,
  announcedOn: '2026-12-22',
  special: null,
  general: { start: '2026-12-29', end: '2026-12-30' },
  winnersOn: null,
  size: null,
  ranks: [],
  url: 'https://www.applyhome.co.kr',
  ...over,
})

test('후보: 오늘 포함 3일 안에 공고, 마감 전만', () => {
  const list = [
    make('today'),
    make('d-2', { announcedOn: '2026-12-20' }),
    make('d-3', { announcedOn: '2026-12-19' }),
    make('closed', { general: { start: '2026-12-20', end: '2026-12-21' } }),
  ]
  assert.deepEqual(
    digestCandidates(list, '2026-12-22').map((n) => n.id),
    ['today', 'd-2'],
  )
})

test('문구: 접수가 가장 빠른 공고 이름 + 나머지 개수 + 시작일', () => {
  const m = digestMessage([
    make('늦은 단지', { general: { start: '2027-01-05', end: '2027-01-06' } }),
    make('수원 OO', { special: { start: '2026-12-28', end: '2026-12-28' } }),
  ])
  assert.deepEqual(m, {
    title: '새 청약 공고 2건',
    body: '수원 OO 외 1건 · 12/28 접수 시작',
    url: '/',
  })
  assert.equal(digestMessage([make('단지', { general: null })]).body, '단지')
})
