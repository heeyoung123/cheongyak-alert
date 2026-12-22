import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Subscriber } from '@/entities/subscription/server'
import { perDevice } from './perDevice.ts'

const sub = (id: string): Subscriber => ({
  target: { id, endpoint: `https://push.example/${id}`, p256dh: 'p', auth: 'a' },
  filter: { regions: [], kinds: [], keywords: [] },
  favorites: [],
})

test('한 기기에서 던져도 나머지 기기는 처리하고, 실패한 기기 id 와 오류를 돌려줌', async () => {
  const boom = new Error('fk')
  const done: string[] = []
  const failures = await perDevice([sub('a'), sub('b'), sub('c')], async ({ target }) => {
    if (target.id === 'b') throw boom
    done.push(target.id)
  })
  assert.deepEqual(done, ['a', 'c'])
  assert.deepEqual(failures, [{ subscriptionId: 'b', error: boom }])
})
