import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Notice } from './notice.ts'
import { keyDates, reminderMessage, remindersOn } from './notice.reminder.ts'

const make = (id: string, over: Partial<Notice> = {}): Notice => ({
  id,
  kind: 'APT',
  name: id,
  detailType: null,
  region: '서울',
  address: '서울특별시 1',
  households: null,
  announcedOn: '2026-12-21',
  special: { start: '2026-12-31', end: '2026-12-31' },
  general: { start: '2026-12-31', end: '2027-01-06' },
  winnersOn: '2027-01-13',
  size: null,
  ranks: [
    { rank: 1, area: 'local', period: { start: '2027-01-04', end: '2027-01-04' } },
    { rank: 1, area: 'etc', period: { start: '2027-01-05', end: '2027-01-05' } },
  ],
  url: 'https://www.applyhome.co.kr',
  ...over,
})

test('주요 날짜: 특별공급, 순위별 접수, 당첨자 발표. 같은 날짜는 이름을 합침', () => {
  assert.deepEqual(keyDates(make('a')), [
    { date: '2026-12-31', label: '특별공급' },
    { date: '2027-01-04', label: '1순위 해당지역' },
    { date: '2027-01-05', label: '1순위 기타지역' },
    { date: '2027-01-13', label: '당첨자 발표' },
  ])
  const sameDay = make('b', {
    ranks: [{ rank: 1, area: 'local', period: { start: '2026-12-31', end: '2026-12-31' } }],
  })
  assert.deepEqual(keyDates(sameDay)[0], { date: '2026-12-31', label: '특별공급·1순위' })
  assert.deepEqual(
    keyDates(make('c', { kind: 'REMNDR', special: null, ranks: [], winnersOn: null })),
    [{ date: '2026-12-31', label: '청약 접수' }],
  )
})

test('그날 일정이 있는 공고만, 문구는 시간대에 따라 내일/오늘', () => {
  const list = [
    make('장안 솔렌시아'),
    make('다른 단지', { special: null, ranks: [], general: null, winnersOn: null }),
  ]
  const items = remindersOn(list, '2027-01-04')
  assert.deepEqual(
    items.map((i) => [i.notice.id, i.label]),
    [['장안 솔렌시아', '1순위 해당지역']],
  )
  assert.deepEqual(reminderMessage(items, 'evening'), {
    title: '내일 청약 일정이 있어요',
    body: '장안 솔렌시아 1순위 해당지역',
    url: '/',
  })
  assert.equal(reminderMessage([...items, ...items], 'morning').title, '오늘 청약 일정이 있어요')
  assert.equal(
    reminderMessage([...items, ...items], 'morning').body,
    '장안 솔렌시아 1순위 해당지역 외 1건',
  )
})
