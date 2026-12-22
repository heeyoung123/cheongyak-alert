'use client'

import { useEffect, useState } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface FavoriteState {
  ids: string[] // 공고 id (주택관리번호-공고번호)
  toggle: (id: string) => void
}

// 단순화: 50개까지만 (서버 구독 본문 한도와 같음). 넘으면 가장 오래된 것부터 빠짐
const MAX = 50

export const useFavoriteStore = create<FavoriteState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) =>
        set(({ ids }) => ({
          ids: ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id].slice(-MAX),
        })),
    }),
    { name: 'cheongyak-favorite:v1', skipHydration: true },
  ),
)

/** 서버 렌더와 첫 화면을 맞추려고 마운트 뒤에 저장값을 읽음 */
export const useFavoriteHydrated = () => {
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => {
    const unsub = useFavoriteStore.persist.onFinishHydration(() => setHydrated(true))
    void useFavoriteStore.persist.rehydrate()
    return unsub
  }, [])
  return hydrated
}
