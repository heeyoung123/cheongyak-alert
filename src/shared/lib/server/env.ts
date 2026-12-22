import { z } from 'zod'

// 모든 환경 변수는 여기에만 선언. 비밀값에는 기본값을 두지 않음
const schema = z.object({
  DATA_GO_KR_KEY: z.string().min(1),
  DATABASE_URL: z.string().startsWith('postgres'),
  NEXT_PUBLIC_VAPID_PUBLIC_KEY: z.string().min(1),
  VAPID_PRIVATE_KEY: z.string().min(1),
  // web-push 가 요구하는 연락처. 개인 메일 대신 서비스 주소를 씀
  VAPID_SUBJECT: z.string().startsWith('https://'),
  // Vercel Cron 이 Authorization: Bearer 로 보내는 값. 추측할 수 없게 길게
  CRON_SECRET: z.string().min(32),
})

export type Env = z.infer<typeof schema>

/** 없거나 틀린 변수의 이름만 알려 줌. 값은 절대 출력하지 않음 */
export const parseEnv = (source: Record<string, string | undefined>): Env => {
  const result = schema.safeParse(source)
  if (!result.success) {
    const names = [...new Set(result.error.issues.map((i) => i.path.join('.')))]
    throw new Error(`Invalid environment variables: ${names.join(', ')}`)
  }
  return result.data
}

let cached: Env | null = null
export const env = (): Env => (cached ??= parseEnv(process.env))
