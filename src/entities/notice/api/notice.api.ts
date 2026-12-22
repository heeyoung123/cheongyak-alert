import { apiClient } from '@/shared/api'
import type { Notice, NoticeFilter, Region } from '../model/notice'
import { toFilterQuery } from '../model/notice.filter'

export const getDistricts = async (
  regions: Region[],
): Promise<{ name: string; count: number }[]> => {
  const res = await apiClient.get<{ items: { name: string; count: number }[] }>('/districts', {
    params: { regions: regions.join(',') },
  })
  return res.data.items
}

export const getNotices = async (filter: NoticeFilter): Promise<Notice[]> => {
  const res = await apiClient.get<{ items: Notice[] }>('/notices', {
    params: toFilterQuery(filter),
  })
  return res.data.items
}
