'use client'

import { useState } from 'react'
import { NOTICE_KINDS, REGIONS, type NoticeFilter, type NoticeKind } from '@/entities/notice'
import { Button } from '@/shared/ui/Button'
import { Chip } from '@/shared/ui/Chip'
import { Label } from '@/shared/ui/Label'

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
  const [keywords, setKeywords] = useState(initial.keywords.join(', '))

  const submit = () =>
    onSave({
      regions,
      kinds,
      keywords: keywords
        .split(/[,\s]+/)
        .map((k) => k.trim())
        .filter(Boolean),
    })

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
      <input
        value={keywords}
        onChange={(e) => setKeywords(e.target.value)}
        placeholder="예: 수원, 화성, 용인"
        className="h-12 w-full rounded-xl bg-bg px-4 text-[0.9375rem] outline-none focus:ring-2 focus:ring-blue"
      />
      <p className="mt-2 text-[0.8125rem] text-muted">
        주소에 이 이름이 들어간 공고만 보여요. 비우면 지역 전체예요.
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
