import { z } from 'zod'
import { noticeFilterSchema } from '../../notice/@x/subscription.ts'

/** 브라우저 PushSubscription.toJSON() 모양 + 조건 */
export const subscribeBody = z.object({
  subscription: z.object({
    endpoint: z.url({ protocol: /^https$/ }).max(1000),
    keys: z.object({ p256dh: z.string().min(1).max(200), auth: z.string().min(1).max(100) }),
  }),
  filter: noticeFilterSchema,
  // 관심 공고 id (주택관리번호-공고번호)
  favorites: z
    .array(z.string().regex(/^\d{1,20}-\d{1,20}$/))
    .max(50)
    .default([]),
})
export type SubscribeBody = z.infer<typeof subscribeBody>
export type SubscribeInput = z.input<typeof subscribeBody>

export const unsubscribeBody = z.object({ endpoint: z.url({ protocol: /^https$/ }).max(1000) })
