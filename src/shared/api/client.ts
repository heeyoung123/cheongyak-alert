import axios, { isAxiosError } from 'axios'

// 화면은 같은 출처의 /api/* (Next Route Handler)만 부름. 공공 API 키는 서버에만 있음
export const apiClient = axios.create({ baseURL: '/api', timeout: 10_000 })

/** 실패한 요청의 상태 코드와 서버가 보낸 문장({ code, message }). 응답이 없으면(네트워크·시간 초과) null */
export const apiErrorOf = (e: unknown): { status: number | null; message: string | null } => {
  if (!isAxiosError(e) || !e.response) return { status: null, message: null }
  const data: unknown = e.response.data
  const message =
    data instanceof Object && 'message' in data && typeof data.message === 'string'
      ? data.message
      : null
  return { status: e.response.status, message }
}
