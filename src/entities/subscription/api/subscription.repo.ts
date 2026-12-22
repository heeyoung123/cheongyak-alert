import type { Prisma } from '@/generated/prisma/client'
import { noticeFilterSchema, type NoticeFilter } from '@/entities/notice/@x/subscription'
import { db, type PushTarget } from '@/shared/lib/server'
import type { SubscribeBody } from '../model/subscription'

// 응답·발송에 필요한 필드만 고름. 행을 그대로 내보내지 않음
const targetSelect = {
  id: true,
  endpoint: true,
  p256dh: true,
  auth: true,
  regions: true,
  kinds: true,
  keywords: true,
  favorites: true,
} satisfies Prisma.PushSubscriptionSelect

type TargetRow = Prisma.PushSubscriptionGetPayload<{ select: typeof targetSelect }>

export interface Subscriber {
  target: PushTarget
  filter: NoticeFilter
  favorites: string[]
}

// DB 의 문자열 배열을 같은 스키마로 다시 검증해 코드 타입으로 좁힘 (캐스팅 없이)
const toSubscriber = (r: TargetRow): Subscriber => ({
  target: { id: r.id, endpoint: r.endpoint, p256dh: r.p256dh, auth: r.auth },
  filter: noticeFilterSchema.parse({ regions: r.regions, kinds: r.kinds, keywords: r.keywords }),
  favorites: r.favorites,
})

/**
 * 같은 endpoint 면 키·조건만 갱신 (다시 눌러도 한 줄). created 는 새로 켠 경우만 true:
 * 확인 알림을 조건 변경 때마다 다시 보내지 않으려고 씀. 동시에 두 번 와도 행은 하나라 결과는 같음
 */
export const saveSubscription = async ({
  subscription: s,
  filter,
  favorites,
}: SubscribeBody): Promise<Subscriber & { created: boolean }> => {
  const existed = await db().pushSubscription.findUnique({
    where: { endpoint: s.endpoint },
    select: { id: true },
  })
  const data = { p256dh: s.keys.p256dh, auth: s.keys.auth, ...filter, favorites }
  const row = await db().pushSubscription.upsert({
    where: { endpoint: s.endpoint },
    create: { endpoint: s.endpoint, ...data },
    update: data,
    select: targetSelect,
  })
  return { ...toSubscriber(row), created: existed === null }
}

/** 없어도 성공 (이미 지운 구독을 다시 지워도 같은 결과) */
export const deleteSubscription = async (endpoint: string): Promise<void> => {
  await db().pushSubscription.deleteMany({ where: { endpoint } })
}

export const deleteSubscriptionById = async (id: string): Promise<void> => {
  await db().pushSubscription.deleteMany({ where: { id } })
}

/** 모든 구독. 단순화: 사용자 수십 명까지는 한 번에 읽음. 늘면 id 커서로 나눠 읽음 */
export const listSubscribers = async (): Promise<Subscriber[]> =>
  (await db().pushSubscription.findMany({ select: targetSelect, orderBy: { id: 'asc' } })).map(
    toSubscriber,
  )

/**
 * 보낼 공고를 먼저 기록하고, 이번에 새로 들어간 것만 돌려줌 (이미 보낸 건 건너뜀).
 * 기록 후 발송이 실패하면 그 공고는 다시 보내지 않음: 알림은 잃어도 되지만 중복은 안 됨
 */
export const reserveDeliveries = async (
  subscriptionId: string,
  noticeIds: string[],
): Promise<string[]> =>
  noticeIds.length === 0
    ? []
    : (
        await db().pushDelivery.createManyAndReturn({
          data: noticeIds.map((noticeId) => ({ subscriptionId, noticeId })),
          skipDuplicates: true,
          select: { noticeId: true },
        })
      ).map((r) => r.noticeId)

/** 관심 공고 일정 알림도 보내기 전에 먼저 기록. 새로 들어간 공고 id 만 돌려줌 */
export const reserveReminders = async (
  subscriptionId: string,
  noticeIds: string[],
  onDate: string,
  slot: 'evening' | 'morning',
): Promise<string[]> =>
  noticeIds.length === 0
    ? []
    : (
        await db().pushReminder.createManyAndReturn({
          data: noticeIds.map((noticeId) => ({ subscriptionId, noticeId, onDate, slot })),
          skipDuplicates: true,
          select: { noticeId: true },
        })
      ).map((r) => r.noticeId)
