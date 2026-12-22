import { z } from 'zod'
import { noticeFilterSchema } from '../../notice/@x/subscription.ts'

/** 브라우저 PushSubscription.toJSON() 모양 + 조건 */
export const subscribeBody = z.object({
  subscription: z.object({
    endpoint: z.url({ protocol: /^https$/ }).max(1000),
    keys: z.object({ p256dh: z.string().min(1).max(200), auth: z.string().min(1).max(100) }),
  }),
  filter: noticeFilterSchema,
})
export type SubscribeBody = z.infer<typeof subscribeBody>

export const unsubscribeBody = z.object({ endpoint: z.url({ protocol: /^https$/ }).max(1000) })
