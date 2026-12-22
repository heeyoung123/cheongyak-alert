import { z } from 'zod'
import { NOTICE_KINDS, REGIONS, type NoticeFilter, type NoticeKind } from './notice.ts'

const KIND_KEYS = Object.keys(NOTICE_KINDS) as [NoticeKind, ...NoticeKind[]]

// 고른 시도의 칩을 다 골라도 넘지 않게 (경기·서울만 31곳). 화면은 개수를 막지 않음
export const KEYWORDS_MAX = 100
// 시·군·구 이름 하나의 길이. 직접 입력도 같은 값으로 거름
export const KEYWORD_MAX_LENGTH = 20

const list = <T extends z.ZodType<unknown, string>>(item: T, max: number) =>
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
    .pipe(z.array(item).max(max))

/** GET 쿼리(쉼표 구분) → NoticeFilter. 화면과 서버가 같은 규칙으로 직렬화 */
export const noticeFilterQuery = z.object({
  regions: list(z.enum(REGIONS), REGIONS.length),
  kinds: list(z.enum(KIND_KEYS), KIND_KEYS.length),
  keywords: list(z.string().max(KEYWORD_MAX_LENGTH), KEYWORDS_MAX),
})

export const toFilterQuery = (f: NoticeFilter): Record<string, string> => ({
  regions: f.regions.join(','),
  kinds: f.kinds.join(','),
  keywords: f.keywords.join(','),
})

/** 본문(JSON)으로 받는 조건. 알림 구독에 함께 저장 */
export const noticeFilterSchema = z.object({
  regions: z.array(z.enum(REGIONS)).max(REGIONS.length),
  kinds: z.array(z.enum(KIND_KEYS)).max(KIND_KEYS.length),
  keywords: z.array(z.string().trim().min(1).max(KEYWORD_MAX_LENGTH)).max(KEYWORDS_MAX),
})
