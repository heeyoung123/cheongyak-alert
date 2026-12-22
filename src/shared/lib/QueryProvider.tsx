'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'

export const QueryProvider = ({ children }: { children: ReactNode }) => {
  // 요청마다 새로 만들지 않도록 컴포넌트 수명 동안 하나만 둠
  const [client] = useState(() => new QueryClient())
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
