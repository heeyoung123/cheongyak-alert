export interface ErrorEntry {
  code: string
  status: number
  message: string // 사용자가 그대로 보는 한국어 문장
}

export class AppError extends Error {
  constructor(readonly entry: ErrorEntry) {
    super(entry.code)
  }
}

export const throwError = (entry: ErrorEntry): never => {
  throw new AppError(entry)
}

/** 카탈로그에 있는 오류만 { code, message } 로. 그 밖의 오류는 내부 사정을 숨김 */
export const errorResponse = (e: unknown): Response => {
  const entry =
    e instanceof AppError
      ? e.entry
      : { code: 'INTERNAL_ERROR', status: 500, message: '잠시 후 다시 시도해 주세요.' }
  return Response.json({ code: entry.code, message: entry.message }, { status: entry.status })
}
