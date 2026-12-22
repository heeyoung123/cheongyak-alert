import type { SubscribeInput } from '@/entities/subscription'
import { apiClient } from '@/shared/api'

export const postSubscription = async (body: SubscribeInput): Promise<{ confirmed: boolean }> =>
  (await apiClient.post<{ confirmed: boolean }>('/subscriptions', body)).data

export const deleteSubscription = async (endpoint: string): Promise<void> => {
  await apiClient.delete('/subscriptions', { data: { endpoint } })
}
