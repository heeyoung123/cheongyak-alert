import { cacheLife } from 'next/cache'
import type { z } from 'zod'
import { AppError, env, log, throwError } from '@/shared/lib/server'
import type { Notice } from '../model/notice'
import { NoticeError } from '../model/notice.errors'
import { fromApt, fromRemndr, fromUrbty } from './applyhome.mapper'
import { aptRow, pageOf, remndrRow, urbtyRow } from './applyhome.schema'

const BASE = 'https://api.odcloud.kr/api/ApplyhomeInfoDetailSvc/v1'
const PER_PAGE = 100
const MAX_PAGES = 10 // 단순화: 60일치가 1000건을 넘으면 잘림. 넘는 게 보이면 늘림

const fetchAll = async <T extends z.ZodType>(op: string, row: T, since: string) => {
  const rows: z.infer<T>[] = []
  for (let page = 1; page <= MAX_PAGES; page++) {
    const url = new URL(`${BASE}/${op}`)
    url.search = new URLSearchParams({
      serviceKey: env().DATA_GO_KR_KEY,
      page: String(page),
      perPage: String(PER_PAGE),
      'cond[RCRIT_PBLANC_DE::GTE]': since,
    }).toString()
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) })
    if (!res.ok) {
      log.error('applyhome.http', { op, status: res.status })
      throwError(NoticeError.UPSTREAM_FAILED)
    }
    const parsed = pageOf(row).safeParse(await res.json())
    if (!parsed.success) {
      log.error('applyhome.schema', { op, issues: parsed.error.issues.length })
      throwError(NoticeError.UPSTREAM_FAILED)
    }
    const body = parsed.data!
    rows.push(...body.data)
    if (page * PER_PAGE >= body.matchCount) break
  }
  return rows
}

/** since(KST, 포함) 이후 모집공고가 난 청약홈 공고 3종. 한 시간 캐시 */
export const getRecentNotices = async (since: string): Promise<Notice[]> => {
  'use cache'
  cacheLife('hours')
  try {
    const [apt, urbty, remndr] = await Promise.all([
      fetchAll('getAPTLttotPblancDetail', aptRow, since),
      fetchAll('getUrbtyOfctlLttotPblancDetail', urbtyRow, since),
      fetchAll('getRemndrLttotPblancDetail', remndrRow, since),
    ])
    log.info('applyhome.fetched', {
      since,
      apt: apt.length,
      urbty: urbty.length,
      remndr: remndr.length,
    })
    return [...apt.map(fromApt), ...urbty.map(fromUrbty), ...remndr.map(fromRemndr)]
  } catch (e) {
    if (e instanceof AppError) throw e
    log.error('applyhome.network', { name: e instanceof Error ? e.name : 'unknown' })
    return throwError(NoticeError.UPSTREAM_FAILED)
  }
}
