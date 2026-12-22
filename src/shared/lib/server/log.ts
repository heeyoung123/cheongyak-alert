// 서버 로그는 여기로만. id와 개수만 남기고 구독 정보·키는 절대 넘기지 않음
type Fields = Record<string, string | number | boolean | null>

export const log = {
  info: (event: string, fields: Fields = {}) =>
    console.info(JSON.stringify({ level: 'info', event, ...fields })),
  error: (event: string, fields: Fields = {}) =>
    console.error(JSON.stringify({ level: 'error', event, ...fields })),
}

/** 오류를 로그 필드로. 메시지에는 요청 값이 섞일 수 있어 이름과 코드(P2003 등)만 남김 */
export const errorFields = (e: unknown): Fields => ({
  name: e instanceof Error ? e.name : 'unknown',
  code: e instanceof Object && 'code' in e && typeof e.code === 'string' ? e.code : null,
})
