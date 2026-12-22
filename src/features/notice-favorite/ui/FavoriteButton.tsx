'use client'

import { useFavoriteStore } from '../model/favorite.store'

/** 공고 카드의 관심 토글 */
export const FavoriteButton = ({ id, name }: { id: string; name: string }) => {
  const on = useFavoriteStore((s) => s.ids.includes(id))
  const toggle = useFavoriteStore((s) => s.toggle)
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`${name} 관심 공고${on ? ' 해제' : '로 저장'}`}
      onClick={() => toggle(id)}
      className={`min-h-9 rounded-full px-3 text-[0.8125rem] font-semibold transition active:scale-[0.97] ${
        on ? 'bg-blue text-white' : 'bg-bg text-sub'
      }`}
    >
      {on ? '관심 공고' : '관심'}
    </button>
  )
}
