'use client'

import { useEffect, useRef, useState } from 'react'
import type { NoticeFilter } from '@/entities/notice'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { useDisablePush, useEnablePush, useSyncPushPrefs } from '../api/push-subscribe.mutations'
import { currentSubscription, pushSupport, type PushSupport } from '../lib/browserPush'

type Status = 'loading' | 'off' | 'on' | 'denied'

/** 매일 아침 새 공고 알림 켜기/끄기. 조건·관심 공고가 바뀌면 켜 둔 구독에도 함께 저장 */
export const PushCard = ({ filter, favorites }: { filter: NoticeFilter; favorites: string[] }) => {
  const [support, setSupport] = useState<PushSupport | null>(null)
  const [status, setStatus] = useState<Status>('loading')
  const enable = useEnablePush()
  const disable = useDisablePush()
  const sync = useSyncPushPrefs()

  const first = useRef({ filter, favorites })
  const { mutate: syncPrefs } = sync

  useEffect(() => {
    const s = pushSupport()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 기능은 마운트 뒤에만 알 수 있음
    setSupport(s)
    if (s !== 'supported') return
    void currentSubscription().then((sub) => {
      setStatus(sub ? 'on' : Notification.permission === 'denied' ? 'denied' : 'off')
      // 브라우저 구독이 있으면 열 때마다 서버에 한 번 다시 저장 (같은 기기면 덮어씀).
      // 켜기 중 서버 저장이 실패했거나 서버에서 구독이 지워졌어도 여기서 복구됨
      if (sub) syncPrefs(first.current)
    })
  }, [syncPrefs])

  // 첫 렌더는 건너뛰고, 켜진 상태에서 조건이나 관심 공고가 바뀔 때만 서버에 다시 저장
  useEffect(() => {
    const changed = filter !== first.current.filter || favorites !== first.current.favorites
    if (status === 'on' && changed) syncPrefs({ filter, favorites })
  }, [filter, favorites, status, syncPrefs])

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
              ? '새 공고와 관심 공고 접수일을 알려 드려요.'
              : '앱을 안 열어도 새 공고를 알려 드려요.'}
        </p>
        {(enable.isError || disable.isError) && (
          <p role="alert" className="mt-1 text-sm text-red">
            잠시 후 다시 시도해 주세요.
          </p>
        )}
        {sync.isError && (
          <p role="alert" className="mt-1 text-sm text-red">
            알림 설정을 저장하지 못했어요. 앱을 다시 열면 다시 저장해요.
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
            enable.mutate(
              { filter, favorites },
              {
                onSuccess: (r) => setStatus(r === 'enabled' ? 'on' : 'denied'),
              },
            )
          }
        >
          켜기
        </Button>
      )}
    </Card>
  )
}
