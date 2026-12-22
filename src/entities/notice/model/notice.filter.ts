import { z } from 'zod'
import { NOTICE_KINDS, REGIONS, type NoticeFilter, type NoticeKind } from './notice.ts'

const KIND_KEYS = Object.keys(NOTICE_KINDS) as [NoticeKind, ...NoticeKind[]]
const list = <T extends z.ZodType<unknown, string>>(item: T) =>
  z
    .string()
    .optional()
    .transform((v) =>
      v
        ? v
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
    )
    .pipe(z.array(item).max(20))

/** GET 쿼리(쉼표 구분) → NoticeFilter. 화면과 서버가 같은 규칙으로 직렬화 */
export const noticeFilterQuery = z.object({
  regions: list(z.enum(REGIONS)),
  kinds: list(z.enum(KIND_KEYS)),
  keywords: list(z.string().max(20)),
})

export const toFilterQuery = (f: NoticeFilter): Record<string, string> => ({
  regions: f.regions.join(','),
  kinds: f.kinds.join(','),
  keywords: f.keywords.join(','),
})
