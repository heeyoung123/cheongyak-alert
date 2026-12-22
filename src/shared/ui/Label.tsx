import type { ReactNode } from 'react'

export const Label = ({ children }: { children: ReactNode }) => (
  <p className="mb-2 mt-6 text-[0.8125rem] font-semibold text-muted">{children}</p>
)
