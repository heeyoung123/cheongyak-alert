'use client'

import { useMutation } from '@tanstack/react-query'
import type { NoticeFilter } from '@/entities/notice'
import { currentSubscription, subscribeBrowser, toBody } from '../lib/browserPush'
import { deleteSubscription, postSubscription } from './push-subscribe.api'

// 구독 상태는 서버 조회 대신 브라우저(PushManager)가 기준이라 무효화할 쿼리가 없음

/** 권한 요청 → 브라우저 구독 → 서버 저장. 권한을 거절하면 'denied' */
export const useEnablePush = () =>
  useMutation({
    mutationFn: async (filter: NoticeFilter) => {
      const sub = await subscribeBrowser()
      if (!sub) return 'denied' as const
      await postSubscription({ subscription: toBody(sub), filter })
      return 'enabled' as const
    },
  })

/** 이미 켠 기기의 조건만 서버에 다시 저장 */
export const useSyncPushFilter = () =>
  useMutation({
    mutationFn: async (filter: NoticeFilter) => {
      const sub = await currentSubscription()
      if (sub) await postSubscription({ subscription: toBody(sub), filter })
    },
  })

export const useDisablePush = () =>
  useMutation({
    mutationFn: async () => {
      const sub = await currentSubscription()
      if (!sub) return
      await deleteSubscription(sub.endpoint)
      await sub.unsubscribe()
    },
  })
