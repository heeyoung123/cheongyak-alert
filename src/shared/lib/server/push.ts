// web-push 4 는 ESM 이라 default export 가 없음
import { sendNotification, setVapidDetails, WebPushError } from 'web-push'
import { env } from './env'
import { log } from './log'

export interface PushTarget {
  id: string
  endpoint: string
  p256dh: string
  auth: string
}

export interface PushMessage {
  title: string
  body: string
  url: string // 알림을 누르면 열 주소 (앱 안 경로)
}

let configured = false
const configure = () => {
  if (configured) return
  const e = env()
  setVapidDetails(e.VAPID_SUBJECT, e.NEXT_PUBLIC_VAPID_PUBLIC_KEY, e.VAPID_PRIVATE_KEY)
  configured = true
}

/**
 * 푸시 한 건. 던지지 않고 결과만 돌려줌: 발송 실패가 원래 작업을 실패시키면 안 됨.
 * 'gone' 은 브라우저가 구독을 버린 것(404/410)이라 호출한 쪽이 지움
 */
export const sendPush = async (
  t: PushTarget,
  m: PushMessage,
): Promise<'sent' | 'gone' | 'failed'> => {
  configure()
  try {
    await sendNotification(
      { endpoint: t.endpoint, keys: { p256dh: t.p256dh, auth: t.auth } },
      JSON.stringify(m),
      { TTL: 60 * 60 * 24 },
    )
    return 'sent'
  } catch (e) {
    const status = e instanceof WebPushError ? e.statusCode : 0
    if (status === 404 || status === 410) return 'gone'
    log.error('push.failed', { subscriptionId: t.id, status })
    return 'failed'
  }
}
