import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Notice } from './notice.ts'
import { districtOf, districtsOf } from './notice.district.ts'

test('주소에서 시·군·구: 두 번째 단어, 세종·형식이 다른 주소는 null', () => {
  assert.equal(districtOf('경기도 수원시 장안구 OO동 1'), '수원시')
  assert.equal(districtOf('서울특별시 강남구 1'), '강남구')
  assert.equal(districtOf('경기도 가평군 1'), '가평군')
  assert.equal(districtOf('세종특별자치시 반곡동 1'), null)
  // 운영 응답에 실제로 있던 모양
  assert.equal(districtOf('경기도 화성특례시 봉담읍 1'), '화성시')
  assert.equal(districtOf('인천광역시 검단신도시 AA1블록'), null)
  assert.equal(districtOf('인천광역시 검단지구 AA2블록'), null)
  assert.equal(districtOf(''), null)
})

test('고른 시도만, 공고 많은 순', () => {
  const n = (address: string, region: Notice['region']): Notice => ({
    id: address,
    kind: 'APT',
    name: address,
    detailType: null,
    region,
    address,
    households: null,
    announcedOn: '2026-12-21',
    special: null,
    general: null,
    winnersOn: null,
    size: null,
    ranks: [],
    url: 'https://www.applyhome.co.kr',
  })
  const list = [
    n('경기도 화성시 1', '경기'),
    n('경기도 수원시 1', '경기'),
    n('경기도 화성시 2', '경기'),
    n('서울특별시 강남구 1', '서울'),
  ]
  assert.deepEqual(districtsOf(list, ['경기']), [
    { name: '화성시', count: 2 },
    { name: '수원시', count: 1 },
  ])
  assert.deepEqual(districtsOf(list, []), [])
})
