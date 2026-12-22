import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@/generated/prisma/client'
import { env } from './env'

// 개발 중 핫 리로드마다 연결이 새로 생기지 않게 하나만 둠
const globalForPrisma = globalThis as { prisma?: PrismaClient }

export const db = (): PrismaClient =>
  (globalForPrisma.prisma ??= new PrismaClient({
    adapter: new PrismaPg({ connectionString: env().DATABASE_URL }),
  }))
