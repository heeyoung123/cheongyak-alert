// 서버가 뜰 때 한 번: 환경 변수가 없거나 틀리면 요청을 받기 전에 멈춤
export const register = async () => {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  const { env } = await import('@/shared/lib/server')
  env()
}
