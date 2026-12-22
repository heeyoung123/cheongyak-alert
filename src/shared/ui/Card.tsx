import type { HTMLAttributes } from 'react'
import { tv } from 'tailwind-variants'

const card = tv({ base: 'rounded-[1.25rem] bg-card p-6' })

export const Card = ({ className, ...props }: HTMLAttributes<HTMLElement>) => (
  <section className={card({ className })} {...props} />
)
