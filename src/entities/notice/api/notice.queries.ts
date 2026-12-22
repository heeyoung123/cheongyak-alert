import { createQuery, STALE_TIME } from '@/shared/api'
import type { NoticeFilter } from '../model/notice'
import { getNotices } from './notice.api'

export const noticeQueries = {
  all: () => ['notice'] as const,

  list: (filter: NoticeFilter) =>
    createQuery({
      queryKey: [...noticeQueries.all(), 'list', filter],
      queryFn: () => getNotices(filter),
      // 서버가 한 시간 캐시하므로 화면은 기본값이면 충분
      staleTime: STALE_TIME.DEFAULT,
    }),
}
