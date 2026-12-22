import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseEnv } from './env.ts'

test('없는 변수는 이름만 알려 주고 값은 출력하지 않음', () => {
  assert.throws(() => parseEnv({}), { message: 'Invalid environment variables: DATA_GO_KR_KEY' })
  assert.throws(() => parseEnv({ DATA_GO_KR_KEY: '' }), /DATA_GO_KR_KEY/)
})

test('선언하지 않은 변수는 버림', () => {
  assert.deepEqual(parseEnv({ DATA_GO_KR_KEY: 'k', HOME: '/root' }), { DATA_GO_KR_KEY: 'k' })
})
