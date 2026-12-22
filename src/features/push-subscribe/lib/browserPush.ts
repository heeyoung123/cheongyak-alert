'use client'

// 브라우저 푸시 API를 감싼 곳. 다른 코드는 navigator.serviceWorker 를 직접 쓰지 않음

export type PushSupport = 'supported' | 'ios-needs-install' | 'unsupported'

export const pushSupport = (): PushSupport => {
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent)
  const standalone = window.matchMedia('(display-mode: standalone)').matches
  // iOS 는 홈 화면에 추가한 앱에서만 푸시를 쓸 수 있음 (16.4+)
  if (ios && !standalone) return 'ios-needs-install'
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
    ? 'supported'
    : 'unsupported'
}

const registration = () =>
  navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' })

export const currentSubscription = async (): Promise<PushSubscription | null> =>
  (await registration()).pushManager.getSubscription()

const toKey = (base64: string) => {
  const raw = atob(
    (base64 + '='.repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/'),
  )
  return Uint8Array.from(raw, (c) => c.charCodeAt(0))
}

/** 권한을 묻고 구독. 거절하면 null */
export const subscribeBrowser = async (): Promise<PushSubscription | null> => {
  if ((await Notification.requestPermission()) !== 'granted') return null
  const reg = await registration()
  return (
    (await reg.pushManager.getSubscription()) ??
    reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: toKey(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? ''),
    })
  )
}

/** toJSON() 은 keys 가 선택 필드라 서버 본문 모양으로 맞춤 */
export const toBody = (s: PushSubscription) => {
  const json = s.toJSON()
  return {
    endpoint: s.endpoint,
    keys: { p256dh: json.keys?.p256dh ?? '', auth: json.keys?.auth ?? '' },
  }
}
