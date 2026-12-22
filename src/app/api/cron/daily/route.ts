import { digestCandidates, digestMessage, LOOKBACK_DAYS, matchesFilter } from '@/entities/notice'
import { getRecentNotices } from '@/entities/notice/server'
import {
  deleteSubscriptionById,
  listSubscribers,
  reserveDeliveries,
} from '@/entities/subscription/server'
import { addDays, todayKst } from '@/shared/lib'
import { errorResponse, log, sendPush } from '@/shared/lib/server'
import { authorizedCron } from '../_lib/auth'
import { sendReminders } from '../_lib/reminders'

// GET /api/cron/daily: Vercel Cron 이 매일 KST 08:00 에 부름. 새 공고 묶음 + 관심 공고 '오늘' 일정 알림.
// 두 번 불려도 같은 알림을 다시 보내지 않음
export const GET = async (req: Request) => {
  if (!authorizedCron(req)) return new Response(null, { status: 401 })
  try {
    const today = todayKst(new Date())
    const notices = await getRecentNotices(addDays(today, -LOOKBACK_DAYS))
    const candidates = digestCandidates(notices, today)
    const subscribers = await listSubscribers()
    const counts = { subscribers: 0, sent: 0, skipped: 0, gone: 0, failed: 0 }

    for (const { target, filter } of subscribers) {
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

    const reminders = await sendReminders(subscribers, notices, today, 'morning')
    log.info('cron.daily', { today, candidates: candidates.length, ...counts })
    log.info('cron.reminders', { slot: 'morning', date: today, ...reminders })
    return Response.json({ today, candidates: candidates.length, ...counts, reminders })
  } catch (e) {
    return errorResponse(e)
  }
}
