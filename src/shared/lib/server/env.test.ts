import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseEnv } from './env.ts'

const valid = {
  DATA_GO_KR_KEY: 'k',
  DATABASE_URL: 'postgresql://u:p@localhost/db',
  NEXT_PUBLIC_VAPID_PUBLIC_KEY: 'pub',
  VAPID_PRIVATE_KEY: 'priv',
  VAPID_SUBJECT: 'https://example.com',
  CRON_SECRET: 'x'.repeat(32),
}

test('없거나 틀린 변수는 이름만 알려 주고 값은 출력하지 않음', () => {
  assert.throws(() => parseEnv({}), {
    message:
      'Invalid environment variables: DATA_GO_KR_KEY, DATABASE_URL, NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, CRON_SECRET',
  })
  assert.throws(() => parseEnv({ ...valid, VAPID_SUBJECT: 'mailto:me@example.com' }), {
    message: 'Invalid environment variables: VAPID_SUBJECT',
  })
})

test('선언하지 않은 변수는 버림', () => {
  assert.deepEqual(parseEnv({ ...valid, HOME: '/root' }), valid)
})
