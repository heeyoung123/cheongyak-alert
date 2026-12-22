import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatPrice, formatSize, summarizeTypes } from './notice.size.ts'

test('주택형 요약: 전용면적 범위(반올림)와 최고 금액, 빈 값은 무시', () => {
  assert.deepEqual(
    summarizeTypes([
      { area: 59.98, price: 46436 },
      { area: 84.99, price: 62100 },
      { area: null, price: null },
    ]),
    { minArea: 60, maxArea: 85, topPrice: 62100 },
  )
  assert.deepEqual(summarizeTypes([{ area: 35.83, price: null }]), {
    minArea: 36,
    maxArea: 36,
    topPrice: null,
  })
  assert.equal(summarizeTypes([]), null)
})

test('금액 표기: 1억 미만은 만 단위, 이상은 억 소수 한 자리', () => {
  assert.deepEqual(
    [formatPrice(9500), formatPrice(62100), formatPrice(120000), formatPrice(43390)],
    ['9,500만', '6.2억', '12억', '4.3억'],
  )
})

test('카드 한 줄', () => {
  assert.equal(
    formatSize({ minArea: 59, maxArea: 84, topPrice: 62100 }),
    '전용 59~84㎡ · 최고 6.2억',
  )
  assert.equal(formatSize({ minArea: 36, maxArea: 36, topPrice: null }), '전용 36㎡')
})
