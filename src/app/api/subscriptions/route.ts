import {
  deleteSubscription,
  deleteSubscriptionById,
  saveSubscription,
  subscribeBody,
  SubscriptionError,
  unsubscribeBody,
} from '@/entities/subscription/server'
import { errorResponse, log, sendPush, throwError } from '@/shared/lib/server'

const readJson = async (req: Request) => req.json().catch(() => null)

// POST /api/subscriptions { subscription, filter } → 새로 켜면 201 + 확인 알림 1건, 이미 있으면 조건만 갱신하고 200
export const POST = async (req: Request) => {
  try {
    const parsed = subscribeBody.safeParse(await readJson(req))
    const body = parsed.success ? parsed.data : throwError(SubscriptionError.INVALID)
    const { target, created } = await saveSubscription(body)
    log.info('subscription.saved', { subscriptionId: target.id, created })
    if (!created) return Response.json({ confirmed: false }, { status: 200 })

    const result = await sendPush(target, {
      title: '알림이 켜졌어요',
      body: '조건에 맞는 새 청약 공고가 올라오면 매일 아침 알려 드릴게요.',
      url: '/',
    })
    if (result === 'gone') await deleteSubscriptionById(target.id)
    return Response.json({ confirmed: result === 'sent' }, { status: 201 })
  } catch (e) {
    return errorResponse(e)
  }
}

// DELETE /api/subscriptions { endpoint } → 204
export const DELETE = async (req: Request) => {
  try {
    const parsed = unsubscribeBody.safeParse(await readJson(req))
    const { endpoint } = parsed.success ? parsed.data : throwError(SubscriptionError.INVALID)
    await deleteSubscription(endpoint)
    return new Response(null, { status: 204 })
  } catch (e) {
    return errorResponse(e)
  }
}
