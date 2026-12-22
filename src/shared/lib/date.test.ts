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

test('짧은 날짜와 D-day 표기', async () => {
  const { dday, shortDate } = await import('./date.ts')
  assert.equal(shortDate('2026-12-29'), '12월 29일 (화)')
  assert.deepEqual([dday(0), dday(3), dday(-2)], ['오늘', 'D-3', '2일 지남'])
})
