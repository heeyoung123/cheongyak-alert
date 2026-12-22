import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addDays, diffDays, todayKst } from './date.ts'

test('오늘은 KST 자정 기준', () => {
  assert.equal(todayKst(new Date('2026-12-21T15:00:00Z')), '2026-12-22')
  assert.equal(todayKst(new Date('2026-12-21T14:59:59Z')), '2026-12-21')
})

test('날짜 더하기·차이는 월·연 경계를 넘어도 맞음', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01')
  assert.equal(addDays('2027-03-01', -1), '2027-02-28')
  assert.equal(diffDays('2026-12-22', '2027-01-05'), 14)
})
