import { timingSafeEqual } from 'node:crypto'
import { digestCandidates, digestMessage, LOOKBACK_DAYS, matchesFilter } from '@/entities/notice'
import { getRecentNotices } from '@/entities/notice/server'
import {
  deleteSubscriptionById,
  listSubscribers,
  reserveDeliveries,
} from '@/entities/subscription/server'
import { addDays, todayKst } from '@/shared/lib'
import { env, errorResponse, log, sendPush } from '@/shared/lib/server'

const authorized = (req: Request) => {
  const got = Buffer.from(req.headers.get('authorization') ?? '')
  const want = Buffer.from(`Bearer ${env().CRON_SECRET}`)
  return got.length === want.length && timingSafeEqual(got, want)
}

// GET /api/cron/daily: Vercel Cron 이 매일 KST 08:00 에 부름. 두 번 불려도 같은 공고를 다시 보내지 않음
export const GET = async (req: Request) => {
  if (!authorized(req)) return new Response(null, { status: 401 })
  try {
    const today = todayKst(new Date())
    const candidates = digestCandidates(
      await getRecentNotices(addDays(today, -LOOKBACK_DAYS)),
      today,
    )
    const counts = { subscribers: 0, sent: 0, skipped: 0, gone: 0, failed: 0 }

    for (const { target, filter } of await listSubscribers()) {
      counts.subscribers++
      const matched = candidates.filter((n) => matchesFilter(n, filter))
      const fresh = new Set(
        await reserveDeliveries(
          target.id,
          matched.map((n) => n.id),
        ),
      )
      const toSend = matched.filter((n) => fresh.has(n.id))
      if (toSend.length === 0) {
        counts.skipped++
        continue
      }
      // 한 기기의 실패가 다른 기기 발송을 막지 않음 (sendPush 는 던지지 않음)
      const result = await sendPush(target, digestMessage(toSend))
      counts[result]++
      if (result === 'gone') await deleteSubscriptionById(target.id)
    }

    log.info('cron.daily', { today, candidates: candidates.length, ...counts })
    return Response.json({ today, candidates: candidates.length, ...counts })
  } catch (e) {
    return errorResponse(e)
  }
}
