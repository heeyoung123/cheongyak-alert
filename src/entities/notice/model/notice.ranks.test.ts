import assert from 'node:assert/strict'
import { test } from 'node:test'
import { rankRows } from './notice.ranks.ts'

const p = (start: string, end = start) => ({ start, end })

test('같은 순위의 지역 날짜가 모두 같으면 한 줄', () => {
  assert.deepEqual(
    rankRows([
      { rank: 1, area: 'local', period: p('2026-12-28') },
      { rank: 1, area: 'gg', period: p('2026-12-28') },
      { rank: 1, area: 'etc', period: p('2026-12-28') },
      { rank: 2, area: 'local', period: p('2026-12-30') },
    ]),
    [
      { label: '1순위', period: p('2026-12-28') },
      { label: '2순위', period: p('2026-12-30') },
    ],
  )
})

test('지역마다 날짜가 다르면 같은 날짜끼리 묶어 나눔', () => {
  assert.deepEqual(
    rankRows([
      { rank: 1, area: 'local', period: p('2027-01-04') },
      { rank: 1, area: 'gg', period: p('2027-01-05') },
      { rank: 1, area: 'etc', period: p('2027-01-05') },
    ]),
    [
      { label: '1순위 해당지역', period: p('2027-01-04') },
      { label: '1순위 경기·기타지역', period: p('2027-01-05') },
    ],
  )
  assert.deepEqual(rankRows([]), [])
})
