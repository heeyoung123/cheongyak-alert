import assert from 'node:assert/strict'
import { test } from 'node:test'
import { splitTyped } from './typedKeywords.ts'

test('쉼표·띄어쓰기로 나눠 여러 개를 넣고, 이미 고른 것은 다시 넣지 않음', () => {
  assert.deepEqual(splitTyped('수원시, 화성시  오산시,평택시', ['화성시'], 20), {
    added: ['수원시', '오산시', '평택시'],
    rejected: [],
  })
})

test('길이 제한을 넘는 단어는 넣지 않고 따로 돌려줌 (입력창에 남기려고)', () => {
  const long = '가'.repeat(21)
  assert.deepEqual(splitTyped(`과천시 ${long}`, [], 20), { added: ['과천시'], rejected: [long] })
  assert.deepEqual(splitTyped('가'.repeat(20), [], 20), { added: ['가'.repeat(20)], rejected: [] })
})
