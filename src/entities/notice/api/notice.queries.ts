import { createQuery, STALE_TIME } from '@/shared/api'
import type { NoticeFilter, Region } from '../model/notice'
import { getDistricts, getNotices } from './notice.api'

export const noticeQueries = {
  all: () => ['notice'] as const,

  list: (filter: NoticeFilter) =>
    createQuery({
      queryKey: [...noticeQueries.all(), 'list', filter],
      queryFn: () => getNotices(filter),
      // 서버가 한 시간 캐시하므로 화면은 기본값이면 충분
      staleTime: STALE_TIME.DEFAULT,
    }),

  // 시·군·구 목록은 하루 사이 크게 바뀌지 않음
  districts: (regions: Region[]) =>
    createQuery({
      queryKey: [...noticeQueries.all(), 'districts', [...regions].sort()],
      queryFn: () => getDistricts(regions),
      enabled: regions.length > 0,
      staleTime: STALE_TIME.VERY_LONG,
    }),
}
