import type { ButtonHTMLAttributes } from 'react'
import { tv, type VariantProps } from 'tailwind-variants'

const button = tv({
  base: 'inline-flex items-center justify-center font-semibold transition active:scale-[0.97] disabled:opacity-40',
  variants: {
    variant: {
      primary: 'bg-blue text-white',
      secondary: 'bg-line text-sub',
      text: 'px-2 font-normal text-sub',
    },
    size: {
      lg: 'h-14 w-full rounded-2xl text-[1.0625rem]',
      md: 'h-12 rounded-xl px-4 text-[0.9375rem]',
      sm: 'min-h-11 rounded-lg px-2 text-sm',
    },
  },
  defaultVariants: { variant: 'primary', size: 'md' },
})

type Props = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof button>

export const Button = ({ variant, size, className, ...props }: Props) => (
  <button type="button" className={button({ variant, size, className })} {...props} />
)
