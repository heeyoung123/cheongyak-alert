import { timingSafeEqual } from 'node:crypto'
import { env } from '@/shared/lib/server'

/** Vercel Cron 이 보내는 Authorization: Bearer <CRON_SECRET> 만 통과 (상수 시간 비교) */
export const authorizedCron = (req: Request) => {
  const got = Buffer.from(req.headers.get('authorization') ?? '')
  const want = Buffer.from(`Bearer ${env().CRON_SECRET}`)
  return got.length === want.length && timingSafeEqual(got, want)
}
