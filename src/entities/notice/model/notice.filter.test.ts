import assert from 'node:assert/strict'
import { test } from 'node:test'
import { KEYWORDS_MAX, noticeFilterQuery, noticeFilterSchema } from './notice.filter.ts'

const names = (n: number) => Array.from({ length: n }, (_, i) => `구${i}`)

test('시·군·구는 칩을 많이 골라도(경기·서울 31곳) 공고 조회와 알림 구독 모두 받음', () => {
  const keywords = names(31)
  assert.ok(noticeFilterQuery.safeParse({ keywords: keywords.join(',') }).success)
  assert.ok(noticeFilterSchema.safeParse({ regions: [], kinds: [], keywords }).success)
})

test(`시·군·구는 ${KEYWORDS_MAX}개까지만 받음`, () => {
  const over = names(KEYWORDS_MAX + 1)
  assert.ok(!noticeFilterQuery.safeParse({ keywords: over.join(',') }).success)
  assert.ok(!noticeFilterSchema.safeParse({ regions: [], kinds: [], keywords: over }).success)
})
