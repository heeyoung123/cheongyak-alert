import { existsSync } from 'node:fs'
import { defineConfig } from 'prisma/config'

// Prisma CLI는 .env.local을 스스로 읽지 않음. 배포 환경은 실제 환경 변수를 넘기므로 파일은 선택
if (existsSync('.env.local')) process.loadEnvFile('.env.local')

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // 마이그레이션은 풀러를 거치지 않는 주소로. env()는 값이 없으면 던지는데 generate는 설치 때 DB 없이도 돌아야 함
  datasource: { url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? '' },
})
