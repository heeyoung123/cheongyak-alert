'use client'

import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import {
  NOTICE_KINDS,
  NoticeCard,
  noticeQueries,
  stageOf,
  type Notice,
  type NoticeFilter,
} from '@/entities/notice'
import { FavoriteButton, useFavoriteHydrated, useFavoriteStore } from '@/features/notice-favorite'
import { FilterForm, useFilterHydrated, useFilterStore } from '@/features/notice-filter'
import { PushCard } from '@/features/push-subscribe'
import { apiErrorOf } from '@/shared/api'
import { addDays, todayKst } from '@/shared/lib'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'

const NEW_DAYS = 3 // 최근 3일 안에 공고된 것에 '새 공고' 표시

const summary = (f: NoticeFilter) =>
  [
    f.regions.length ? f.regions.join('·') : '전국',
    f.kinds.length ? f.kinds.map((k) => NOTICE_KINDS[k]).join('·') : '모든 종류',
    ...f.keywords,
  ].join(' / ')

const Section = ({ title, items, today }: { title: string; items: Notice[]; today: string }) =>
  items.length === 0 ? null : (
    <section className="space-y-3">
      <h2 className="px-2 pt-4 text-[1.0625rem] font-bold">
        {title} <span className="text-blue">{items.length}</span>
      </h2>
      {items.map((n) => (
        <NoticeCard
          key={n.id}
          notice={n}
          today={today}
          isNew={n.announcedOn >= addDays(today, -(NEW_DAYS - 1))}
          action={<FavoriteButton id={n.id} name={n.name} />}
        />
      ))}
    </section>
  )

const Board = ({ filter, onEdit }: { filter: NoticeFilter; onEdit: () => void }) => {
  const today = todayKst(new Date())
  const { data, isPending, isError, error, refetch } = useQuery(noticeQueries.list(filter))
  // 서버가 보낸 문장을 그대로 보여 줌. 조건이 거절된 경우(400)는 다시 시도해도 같아서 조건 수정으로 보냄
  const failure = apiErrorOf(error)
  const favorites = useFavoriteStore((s) => s.ids)
  // 관심 공고는 맨 위에 따로 모으고 아래 묶음에서는 뺌
  const rest = data?.filter((n) => !favorites.includes(n.id)) ?? []

  return (
    <>
      <Card className="flex items-center justify-between gap-3 py-4">
        <p className="min-w-0 text-[0.9375rem] text-sub">{summary(filter)}</p>
        <Button variant="text" size="sm" className="shrink-0 text-blue" onClick={onEdit}>
          조건 바꾸기
        </Button>
      </Card>

      <PushCard filter={filter} favorites={favorites} />

      {isPending && <p className="px-2 py-10 text-center text-muted">공고를 찾고 있어요</p>}
      {isError && (
        <Card className="text-center">
          <p className="text-[0.9375rem]">
            {failure.message ?? '공고를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'}
          </p>
          {failure.status === 400 ? (
            <Button variant="secondary" className="mt-4" onClick={onEdit}>
              조건 바꾸기
            </Button>
          ) : (
            <Button variant="secondary" className="mt-4" onClick={() => void refetch()}>
              다시 시도
            </Button>
          )}
        </Card>
      )}
      {data && data.length === 0 && (
        <Card className="text-center">
          <p className="text-[1.0625rem] font-semibold">지금은 조건에 맞는 공고가 없어요</p>
          <p className="mt-1 text-sm text-muted">새 공고가 올라오면 여기에 바로 보여요.</p>
        </Card>
      )}
      {data && (
        <>
          <Section
            title="관심 공고"
            items={data.filter((n) => favorites.includes(n.id))}
            today={today}
          />
          <Section
            title="접수 중"
            items={rest.filter((n) => stageOf(n, today) === 'open')}
            today={today}
          />
          <Section
            title="접수 예정"
            items={rest.filter((n) => stageOf(n, today) === 'upcoming')}
            today={today}
          />
        </>
      )}
    </>
  )
}

export const NoticeBoard = () => {
  const filterHydrated = useFilterHydrated()
  const favoriteHydrated = useFavoriteHydrated()
  const hydrated = filterHydrated && favoriteHydrated
  const { filter, configured, save } = useFilterStore()
  const [editing, setEditing] = useState(false)

  if (!hydrated) return null

  return (
    <main className="mx-auto w-full max-w-md space-y-3 px-4 pb-16 pt-4">
      <header className="px-2 py-3">
        <p className="text-[1.0625rem] font-bold">청약 알리미</p>
      </header>

      {!configured || editing ? (
        <Card>
          <h1 className="text-[1.5rem] font-bold leading-snug">
            어떤 청약을
            <br />
            찾고 있어요?
          </h1>
          <p className="mt-2 text-[0.9375rem] text-muted">
            한 번만 정해 두면 열 때마다 맞는 공고만 보여 드려요.
          </p>
          <FilterForm
            initial={filter}
            onCancel={configured ? () => setEditing(false) : undefined}
            onSave={(f) => {
              save(f)
              setEditing(false)
            }}
          />
        </Card>
      ) : (
        <Board filter={filter} onEdit={() => setEditing(true)} />
      )}
    </main>
  )
}
