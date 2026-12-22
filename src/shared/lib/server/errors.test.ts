import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AppError, errorResponse } from './errors.ts'

const captureErrors = async (fn: () => unknown) => {
  const lines: string[] = []
  const original = console.error
  console.error = (line: string) => lines.push(line)
  try {
    await fn()
  } finally {
    console.error = original
  }
  return lines
}

test('카탈로그에 없는 오류는 500 으로 숨기고, 로그에는 이름과 코드만 남김 (메시지는 남기지 않음)', async () => {
  const e = Object.assign(new Error('endpoint=https://push.example/secret'), { code: 'P2003' })
  let status = 0
  const lines = await captureErrors(() => (status = errorResponse(e).status))
  assert.equal(status, 500)
  assert.equal(lines.length, 1)
  assert.deepEqual(JSON.parse(lines[0]), {
    level: 'error',
    event: 'internal_error',
    name: 'Error',
    code: 'P2003',
  })
})

test('카탈로그 오류는 그 상태 코드로 돌려주고 로그를 남기지 않음', async () => {
  const e = new AppError({ code: 'X', status: 400, message: '틀린 요청' })
  let status = 0
  const lines = await captureErrors(() => (status = errorResponse(e).status))
  assert.equal(status, 400)
  assert.deepEqual(lines, [])
})
