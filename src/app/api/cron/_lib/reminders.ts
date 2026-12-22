import { reminderMessage, remindersOn, type Notice, type ReminderSlot } from '@/entities/notice'
import {
  deleteSubscriptionById,
  reserveReminders,
  type Subscriber,
} from '@/entities/subscription/server'
import { errorFields, log, sendPush } from '@/shared/lib/server'
import { perDevice } from './perDevice'

/**
 * 관심 공고 중 date 에 일정이 있는 것을 기기마다 1건으로 알림.
 * 보낼 공고를 먼저 기록하고 새로 들어간 것만 보내서 두 번 돌아도 같은 결과
 */
export const sendReminders = async (
  subscribers: Subscriber[],
  notices: Notice[],
  date: string,
  slot: ReminderSlot,
) => {
  const counts = { sent: 0, skipped: 0, gone: 0, failed: 0 }
  const failures = await perDevice(subscribers, async ({ target, favorites }) => {
    const items = remindersOn(
      notices.filter((n) => favorites.includes(n.id)),
      date,
    )
    const fresh = new Set(
      await reserveReminders(
        target.id,
        items.map((i) => i.notice.id),
        date,
        slot,
      ),
    )
    const toSend = items.filter((i) => fresh.has(i.notice.id))
    if (toSend.length === 0) {
      counts.skipped++
      return
    }
    const result = await sendPush(target, reminderMessage(toSend, slot))
    counts[result]++
    if (result === 'gone') await deleteSubscriptionById(target.id)
  })
  for (const f of failures)
    log.error('cron.reminder_failed', {
      slot,
      subscriptionId: f.subscriptionId,
      ...errorFields(f.error),
    })
  counts.failed += failures.length
  return counts
}
