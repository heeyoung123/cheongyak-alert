// 서버 로그는 여기로만. id와 개수만 남기고 구독 정보·키는 절대 넘기지 않음
type Fields = Record<string, string | number | boolean | null>

export const log = {
  info: (event: string, fields: Fields = {}) =>
    console.info(JSON.stringify({ level: 'info', event, ...fields })),
  error: (event: string, fields: Fields = {}) =>
    console.error(JSON.stringify({ level: 'error', event, ...fields })),
}
