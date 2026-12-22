import type { Subscriber } from '@/entities/subscription/server'

/**
 * 기기마다 fn 을 부름. 한 기기에서 무엇이 실패해도(DB 오류 포함) 다음 기기로 넘어가고,
 * 실패한 기기 id 와 오류를 돌려줌 (로그는 부른 쪽이 남김)
 */
export const perDevice = async (
  subscribers: Subscriber[],
  fn: (s: Subscriber) => Promise<void>,
): Promise<{ subscriptionId: string; error: unknown }[]> => {
  const failures: { subscriptionId: string; error: unknown }[] = []
  for (const s of subscribers) {
    try {
      await fn(s)
    } catch (error) {
      failures.push({ subscriptionId: s.target.id, error })
    }
  }
  return failures
}
