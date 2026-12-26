import { Delete } from 'lucide-react'
import { useRef } from 'react'

import { cn } from '#/lib/utils'

import { pop, useChange } from './motion'

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const
const KEY =
  'sheet-key bg-muted active:bg-accent grid h-12 cursor-pointer place-items-center rounded-xl text-center text-[21px] font-bold'

/**
 * The sheet's own number keys, with the amount typed so far above them. It never opens the
 * phone's keyboard. Amounts stop at three digits.
 */
export function NumberKeys({
  digits,
  onDigits,
}: {
  digits: string
  onDigits: (digits: string) => void
}) {
  const amount = useRef<HTMLSpanElement>(null)
  // Each key you press lands in the amount.
  useChange(digits, (before, now) => pop(amount.current, now.length < before.length ? 0.92 : 1.1))
  return (
    <>
      <output
        aria-label="Amount"
        className={cn(
          'bg-muted grid h-[52px] place-items-center rounded-xl text-[32px] font-extrabold tabular-nums',
          !digits && 'text-muted-foreground',
        )}
      >
        <span ref={amount}>{digits || '0'}</span>
      </output>
      <div className="grid grid-cols-3 gap-1.5">
        {DIGITS.map((digit) => (
          <button
            key={digit}
            type="button"
            className={KEY}
            onClick={() => onDigits((digits + digit).slice(0, 3))}
          >
            {digit}
          </button>
        ))}
        <button type="button" className={cn(KEY, 'text-sm')} onClick={() => onDigits('')}>
          Clear
        </button>
        <button
          type="button"
          className={KEY}
          onClick={() => onDigits(digits ? (digits + '0').slice(0, 3) : '')}
        >
          0
        </button>
        <button
          type="button"
          aria-label="Delete last digit"
          className={KEY}
          onClick={() => onDigits(digits.slice(0, -1))}
        >
          <Delete aria-hidden className="size-5" />
        </button>
      </div>
    </>
  )
}
