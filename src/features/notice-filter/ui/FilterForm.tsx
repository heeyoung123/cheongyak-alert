'use client'

import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import {
  KEYWORD_MAX_LENGTH,
  NOTICE_KINDS,
  noticeQueries,
  REGIONS,
  type NoticeFilter,
  type NoticeKind,
} from '@/entities/notice'
import { Button } from '@/shared/ui/Button'
import { Chip } from '@/shared/ui/Chip'
import { Label } from '@/shared/ui/Label'
import { splitTyped } from '../model/typedKeywords'

const toggle = <T,>(list: T[], item: T, on: boolean) =>
  on ? [...list, item] : list.filter((x) => x !== item)

/** 지역·종류·시군 키워드. 아무것도 안 고르면 전체 */
export const FilterForm = ({
  initial,
  onSave,
  onCancel,
}: {
  initial: NoticeFilter
  onSave: (f: NoticeFilter) => void
  onCancel?: () => void
}) => {
  const [regions, setRegions] = useState(initial.regions)
  const [kinds, setKinds] = useState(initial.kinds)
  const [keywords, setKeywords] = useState(initial.keywords)
  const [typed, setTyped] = useState('')
  const { data: districts } = useQuery(noticeQueries.districts(regions))
  // 공고에서 뽑은 시·군·구 + 이미 골랐지만 목록에 없는 것(직접 입력한 것)
  const options = [
    ...(districts ?? []).map((d) => d.name),
    ...keywords.filter((k) => !districts?.some((d) => d.name === k)),
  ]

  // 너무 긴 단어는 넣지 않고 입력창에 남겨 안내함
  const typedSplit = splitTyped(typed, keywords, KEYWORD_MAX_LENGTH)
  const addTyped = () => {
    setKeywords((prev) => [...prev, ...typedSplit.added])
    setTyped(typedSplit.rejected.join(' '))
  }

  // 입력창에 쓰다 만 것도 저장할 때 함께 넣음
  const submit = () => onSave({ regions, kinds, keywords: [...keywords, ...typedSplit.added] })

  return (
    <div>
      <Label>지역 (여러 개 선택)</Label>
      <div className="flex flex-wrap gap-2">
        {REGIONS.map((r) => (
          <Chip
            key={r}
            selected={regions.includes(r)}
            onChange={(on) => setRegions((prev) => toggle(prev, r, on))}
          >
            {r}
          </Chip>
        ))}
      </div>

      <Label>주택 종류</Label>
      <div className="flex flex-wrap gap-2">
        {(Object.entries(NOTICE_KINDS) as [NoticeKind, string][]).map(([k, label]) => (
          <Chip
            key={k}
            selected={kinds.includes(k)}
            onChange={(on) => setKinds((prev) => toggle(prev, k, on))}
          >
            {label}
          </Chip>
        ))}
      </div>

      <Label>시·군·구 (선택)</Label>
      {regions.length === 0 ? (
        <p className="text-[0.8125rem] text-muted">지역을 고르면 그 지역의 시·군·구가 나와요.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {options.map((name) => (
            <Chip
              key={name}
              selected={keywords.includes(name)}
              onChange={(on) => setKeywords((prev) => toggle(prev, name, on))}
            >
              {name}
            </Chip>
          ))}
        </div>
      )}
      <div className="mt-3 flex gap-2">
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTyped()}
          placeholder="목록에 없으면 직접 입력 (예: 과천시)"
          aria-label="시·군·구 직접 입력"
          className="h-12 min-w-0 flex-1 rounded-xl bg-bg px-4 text-[0.9375rem] outline-none focus:ring-2 focus:ring-blue"
        />
        <Button variant="secondary" onClick={addTyped} disabled={!typed.trim()}>
          추가
        </Button>
      </div>
      {typedSplit.rejected.length > 0 && (
        <p role="alert" className="mt-2 text-[0.8125rem] text-red">
          시·군·구 이름은 {KEYWORD_MAX_LENGTH}자까지 넣을 수 있어요.
        </p>
      )}
      <p className="mt-2 text-[0.8125rem] text-muted">
        목록은 최근 60일 청약 공고가 있었던 곳이에요. 아무것도 안 고르면 지역 전체예요.
      </p>

      <div className="mt-8 flex gap-2">
        {onCancel && (
          <Button variant="secondary" className="flex-1" onClick={onCancel}>
            취소
          </Button>
        )}
        <Button className="flex-[2]" onClick={submit}>
          이 조건으로 보기
        </Button>
      </div>
    </div>
  )
}
