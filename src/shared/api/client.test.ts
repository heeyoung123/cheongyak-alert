import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios'
import { apiErrorOf } from './client.ts'

const withResponse = (status: number, data: unknown) =>
  new AxiosError('failed', 'ERR_BAD_REQUEST', undefined, undefined, {
    status,
    data,
    statusText: '',
    headers: {},
    config: { headers: new AxiosHeaders() },
  } as AxiosResponse)

test('서버가 보낸 { code, message } 의 상태와 문장을 그대로 꺼냄', () => {
  const e = withResponse(400, { code: 'VALIDATION_FAILED', message: '조건을 다시 확인해 주세요.' })
  assert.deepEqual(apiErrorOf(e), { status: 400, message: '조건을 다시 확인해 주세요.' })
})

test('응답이 없거나(네트워크·시간 초과) 모양이 다르면 null', () => {
  assert.deepEqual(apiErrorOf(new AxiosError('timeout', 'ECONNABORTED')), {
    status: null,
    message: null,
  })
  assert.deepEqual(apiErrorOf(withResponse(502, '<html>')), { status: 502, message: null })
  assert.deepEqual(apiErrorOf(new Error('x')), { status: null, message: null })
})
