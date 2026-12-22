import type { NextRequest } from 'next/server'
import { districtsOf, LOOKBACK_DAYS, noticeFilterQuery } from '@/entities/notice'
import { getRecentNotices, NoticeError } from '@/entities/notice/server'
import { addDays, todayKst } from '@/shared/lib'
import { errorResponse, throwError } from '@/shared/lib/server'

// GET /api/districts?regions=경기,서울 → 최근 60일 공고 주소의 시·군·구 { items: [{ name, count }] }
export const GET = async (req: NextRequest) => {
  try {
    const parsed = noticeFilterQuery
      .pick({ regions: true })
      .safeParse(Object.fromEntries(req.nextUrl.searchParams))
    const { regions } = parsed.success ? parsed.data : throwError(NoticeError.INVALID_FILTER)
    const all = await getRecentNotices(addDays(todayKst(new Date()), -LOOKBACK_DAYS))
    return Response.json({ items: districtsOf(all, regions) })
  } catch (e) {
    return errorResponse(e)
  }
}
