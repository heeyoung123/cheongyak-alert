import type { NextRequest } from 'next/server'
import { getRecentNotices, NoticeError, withSizes } from '@/entities/notice/server'
import { activeSorted, LOOKBACK_DAYS, matchesFilter, noticeFilterQuery } from '@/entities/notice'
import { addDays, todayKst } from '@/shared/lib/date'
import { errorResponse, throwError } from '@/shared/lib/server'

// GET /api/notices?regions=경기&kinds=APT&keywords=수원,화성 → 접수 중·예정 공고 { items }
export const GET = async (req: NextRequest) => {
  try {
    const parsed = noticeFilterQuery.safeParse(Object.fromEntries(req.nextUrl.searchParams))
    const filter = parsed.success ? parsed.data : throwError(NoticeError.INVALID_FILTER)
    const today = todayKst(new Date())
    const all = await getRecentNotices(addDays(today, -LOOKBACK_DAYS))
    const active = activeSorted(
      all.filter((n) => matchesFilter(n, filter)),
      today,
    )
    return Response.json({ items: await withSizes(active) })
  } catch (e) {
    return errorResponse(e)
  }
}
