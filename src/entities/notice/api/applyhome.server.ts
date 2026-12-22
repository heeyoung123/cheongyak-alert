import { cacheLife } from 'next/cache'
import type { z } from 'zod'
import { AppError, env, log, throwError } from '@/shared/lib/server'
import type { Notice, NoticeSize } from '../model/notice'
import { summarizeTypes, type HouseType } from '../model/notice.size'
import { NoticeError } from '../model/notice.errors'
import { fromApt, fromRemndr, fromUrbty, typeFromApt, typeFromUrbty } from './applyhome.mapper'
import {
  aptRow,
  aptTypeRow,
  pageOf,
  remndrRow,
  typeListOf,
  urbtyRow,
  urbtyTypeRow,
} from './applyhome.schema'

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

const fetchTypes = async <T extends z.ZodType<{ PBLANC_NO?: string | null }>>(
  op: string,
  row: T,
  map: (r: z.infer<T>) => HouseType,
  houseManageNo: string,
  pblancNo: string,
): Promise<NoticeSize | null> => {
  const url = new URL(`${BASE}/${op}`)
  // 주택관리번호·공고번호를 함께 걸면 0건이 와서(운영 응답으로 확인) 하나만 걸고 공고번호는 아래에서 거름
  url.search = new URLSearchParams({
    serviceKey: env().DATA_GO_KR_KEY,
    page: '1',
    perPage: '100',
    'cond[HOUSE_MANAGE_NO::EQ]': houseManageNo,
  }).toString()
  const res = await fetch(url, { signal: AbortSignal.timeout(10_000) })
  const parsed = res.ok ? typeListOf(row).safeParse(await res.json()) : null
  if (!parsed?.success) {
    log.error('applyhome.types', { op, status: res.status })
    return null
  }
  const rows: z.infer<T>[] = parsed.data.data
  return summarizeTypes(rows.filter((r) => !r.PBLANC_NO || r.PBLANC_NO === pblancNo).map(map))
}

/**
 * 공고 하나의 주택형 요약. 주택형은 공고 뒤 바뀌지 않아 하루 캐시.
 * 실패해도 던지지 않고 null: 주택형 한 줄이 빠질 뿐 목록은 나가야 함
 */
export const getNoticeSize = async (n: Pick<Notice, 'id' | 'kind'>): Promise<NoticeSize | null> => {
  'use cache'
  cacheLife('days')
  const [houseManageNo, pblancNo] = n.id.split('-')
  try {
    if (n.kind === 'URBTY')
      return await fetchTypes(
        'getUrbtyOfctlLttotPblancMdl',
        urbtyTypeRow,
        typeFromUrbty,
        houseManageNo,
        pblancNo,
      )
    const op = n.kind === 'APT' ? 'getAPTLttotPblancMdl' : 'getRemndrLttotPblancMdl'
    return await fetchTypes(op, aptTypeRow, typeFromApt, houseManageNo, pblancNo)
  } catch (e) {
    log.error('applyhome.types', { kind: n.kind, name: e instanceof Error ? e.name : 'unknown' })
    return null
  }
}

/** 목록에 나갈 공고에 주택형 요약을 붙임. 청약홈에 한꺼번에 몰리지 않게 5개씩 */
export const withSizes = async (list: Notice[]): Promise<Notice[]> => {
  const out: Notice[] = []
  for (let i = 0; i < list.length; i += 5) {
    const chunk = list.slice(i, i + 5)
    const sizes = await Promise.all(chunk.map((n) => getNoticeSize(n)))
    chunk.forEach((n, j) => out.push({ ...n, size: sizes[j] }))
  }
  return out
}
