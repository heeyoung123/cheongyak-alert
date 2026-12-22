import { queryOptions } from '@tanstack/react-query'

export const STALE_TIME = {
  REALTIME: 0,
  DEFAULT: 1000 * 60 * 5,
  LONG: 1000 * 60 * 10,
  VERY_LONG: 1000 * 60 * 30,
  STATIC: Infinity,
} as const

export const createQuery = <TData>(config: {
  queryKey: readonly unknown[]
  queryFn: () => Promise<TData>
  enabled?: boolean
  staleTime?: number
}) =>
  queryOptions({
    queryKey: config.queryKey,
    queryFn: config.queryFn,
    enabled: config.enabled,
    staleTime: config.staleTime ?? STALE_TIME.DEFAULT,
  })
