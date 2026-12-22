import type { ButtonHTMLAttributes } from 'react'
import { tv } from 'tailwind-variants'

const chip = tv({
  base: 'min-h-10 rounded-full px-4 text-[0.9375rem] font-medium transition',
  variants: {
    selected: { true: 'bg-blue text-white', false: 'bg-bg text-sub' },
  },
})

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> & {
  selected: boolean
  onChange: (next: boolean) => void
}

/** 켜고 끄는 선택 칩 */
export const Chip = ({ selected, onChange, className, ...props }: Props) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={() => onChange(!selected)}
    className={chip({ selected, className })}
    {...props}
  />
)
