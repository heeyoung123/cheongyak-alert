import { apiClient } from '@/shared/api'
import type { Notice, NoticeFilter } from '../model/notice'
import { toFilterQuery } from '../model/notice.filter'

export const getNotices = async (filter: NoticeFilter): Promise<Notice[]> => {
  const res = await apiClient.get<{ items: Notice[] }>('/notices', {
    params: toFilterQuery(filter),
  })
  return res.data.items
}
