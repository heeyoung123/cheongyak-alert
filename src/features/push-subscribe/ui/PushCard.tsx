'use client'

import { useEffect, useRef, useState } from 'react'
import type { NoticeFilter } from '@/entities/notice'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { useDisablePush, useEnablePush, useSyncPushFilter } from '../api/push-subscribe.mutations'
import { currentSubscription, pushSupport, type PushSupport } from '../lib/browserPush'

type Status = 'loading' | 'off' | 'on' | 'denied'

/** 매일 아침 새 공고 알림 켜기/끄기. 조건이 바뀌면 켜 둔 구독의 조건도 함께 바꿈 */
export const PushCard = ({ filter }: { filter: NoticeFilter }) => {
  const [support, setSupport] = useState<PushSupport | null>(null)
  const [status, setStatus] = useState<Status>('loading')
  const enable = useEnablePush()
  const disable = useDisablePush()
  const sync = useSyncPushFilter()

  useEffect(() => {
    const s = pushSupport()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 기능은 마운트 뒤에만 알 수 있음
    setSupport(s)
    if (s !== 'supported') return
    void currentSubscription().then((sub) =>
      setStatus(sub ? 'on' : Notification.permission === 'denied' ? 'denied' : 'off'),
    )
  }, [])

  // 첫 렌더는 건너뛰고, 켜진 상태에서 조건이 바뀔 때만 서버에 다시 저장
  const firstFilter = useRef(filter)
  const { mutate: syncFilter } = sync
  useEffect(() => {
    if (status === 'on' && filter !== firstFilter.current) syncFilter(filter)
  }, [filter, status, syncFilter])

  if (support === null) return null

  if (support === 'ios-needs-install')
    return (
      <Card>
        <p className="text-[1.0625rem] font-bold">홈 화면에 추가하면 알림을 받을 수 있어요</p>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-sub">
          사파리 아래쪽 공유 버튼을 누르고 &apos;홈 화면에 추가&apos;를 고른 뒤, 홈 화면의 청약
          알리미로 다시 열어 주세요.
        </p>
      </Card>
    )

  if (support === 'unsupported')
    return (
      <Card>
        <p className="text-[0.9375rem] text-sub">이 브라우저는 알림을 지원하지 않아요.</p>
      </Card>
    )

  const busy = enable.isPending || disable.isPending

  return (
    <Card className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[1.0625rem] font-bold">
          {status === 'on' ? '알림 켜짐' : '매일 아침 알림'}
        </p>
        <p className="mt-1 text-sm text-sub">
          {status === 'denied'
            ? '브라우저 설정에서 이 사이트 알림을 허용해 주세요.'
            : status === 'on'
              ? '조건에 맞는 새 공고가 올라오면 알려 드려요.'
              : '앱을 안 열어도 새 공고를 알려 드려요.'}
        </p>
        {(enable.isError || disable.isError) && (
          <p role="alert" className="mt-1 text-sm text-red">
            잠시 후 다시 시도해 주세요.
          </p>
        )}
      </div>
      {status === 'on' ? (
        <Button
          variant="secondary"
          className="shrink-0"
          disabled={busy}
          onClick={() => disable.mutate(undefined, { onSuccess: () => setStatus('off') })}
        >
          끄기
        </Button>
      ) : (
        <Button
          className="shrink-0"
          disabled={busy || status === 'loading' || status === 'denied'}
          onClick={() =>
            enable.mutate(filter, {
              onSuccess: (r) => setStatus(r === 'enabled' ? 'on' : 'denied'),
            })
          }
        >
          켜기
        </Button>
      )}
    </Card>
  )
}
