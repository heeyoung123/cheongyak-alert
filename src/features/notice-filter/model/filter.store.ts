'use client'

import { useEffect, useState } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { NoticeFilter } from '@/entities/notice'

interface FilterState {
  filter: NoticeFilter
  configured: boolean // 처음 한 번 조건을 정했는지
  save: (filter: NoticeFilter) => void
}

const EMPTY: NoticeFilter = { regions: [], kinds: [], keywords: [] }

// 조건은 이 기기에만 저장. 서버에는 알림 구독할 때만 보냄
export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      filter: EMPTY,
      configured: false,
      save: (filter) => set({ filter, configured: true }),
    }),
    { name: 'cheongyak-filter:v1', skipHydration: true },
  ),
)

/** 서버 렌더와 첫 화면을 맞추려고 마운트 뒤에 저장값을 읽음. 다 읽으면 true */
export const useFilterHydrated = () => {
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => {
    const unsub = useFilterStore.persist.onFinishHydration(() => setHydrated(true))
    void useFilterStore.persist.rehydrate()
    return unsub
  }, [])
  return hydrated
}
