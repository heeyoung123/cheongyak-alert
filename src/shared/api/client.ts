import axios from 'axios'

// 화면은 같은 출처의 /api/* (Next Route Handler)만 부름. 공공 API 키는 서버에만 있음
export const apiClient = axios.create({ baseURL: '/api', timeout: 10_000 })
