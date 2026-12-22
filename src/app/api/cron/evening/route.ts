import { LOOKBACK_DAYS } from '@/entities/notice'
import { getRecentNotices } from '@/entities/notice/server'
import { listSubscribers } from '@/entities/subscription/server'
import { addDays, todayKst } from '@/shared/lib'
import { errorResponse, log } from '@/shared/lib/server'
import { authorizedCron } from '../_lib/auth'
import { sendReminders } from '../_lib/reminders'

// GET /api/cron/evening: Vercel Cron 이 매일 KST 18:00 에 부름. 관심 공고의 '내일' 일정 알림
export const GET = async (req: Request) => {
  if (!authorizedCron(req)) return new Response(null, { status: 401 })
  try {
    const today = todayKst(new Date())
    const tomorrow = addDays(today, 1)
    const notices = await getRecentNotices(addDays(today, -LOOKBACK_DAYS))
    const reminders = await sendReminders(await listSubscribers(), notices, tomorrow, 'evening')
    log.info('cron.reminders', { slot: 'evening', date: tomorrow, ...reminders })
    return Response.json({ date: tomorrow, reminders })
  } catch (e) {
    return errorResponse(e)
  }
}
