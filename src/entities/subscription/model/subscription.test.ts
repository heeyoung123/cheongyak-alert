import assert from 'node:assert/strict'
import { test } from 'node:test'
import { subscribeBody } from './subscription.ts'

const valid = {
  subscription: {
    endpoint: 'https://fcm.googleapis.com/fcm/send/abc',
    keys: { p256dh: 'p', auth: 'a' },
  },
  filter: { regions: ['경기'], kinds: ['APT'], keywords: ['수원'] },
}

test('구독 본문: https endpoint와 공고 조건 코드만 받음', () => {
  assert.ok(subscribeBody.safeParse(valid).success)
  assert.ok(
    !subscribeBody.safeParse({
      ...valid,
      subscription: { ...valid.subscription, endpoint: 'http://x.com' },
    }).success,
  )
  assert.ok(
    !subscribeBody.safeParse({ ...valid, filter: { ...valid.filter, regions: ['Mars'] } }).success,
  )
  assert.ok(
    !subscribeBody.safeParse({ ...valid, filter: { ...valid.filter, keywords: [''] } }).success,
  )
})

test('관심 공고 id 는 주택관리번호-공고번호 모양만, 없으면 빈 배열', () => {
  assert.deepEqual(subscribeBody.parse(valid).favorites, [])
  assert.ok(subscribeBody.safeParse({ ...valid, favorites: ['2026000123-2026000123'] }).success)
  assert.ok(!subscribeBody.safeParse({ ...valid, favorites: ['<script>'] }).success)
})
