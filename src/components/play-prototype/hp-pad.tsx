import { Delete, Heart, ShieldPlus, Sword } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { cn } from '#/lib/utils'

import { Hint } from './layout'
import { Term, TermNote } from './terms'
import { TONES, type Tone } from './tones'

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const
const KEY =
  'bg-muted active:bg-accent grid h-12 cursor-pointer place-items-center rounded-xl text-center text-[21px] font-bold'

/**
 * The number pad under the HP button: type the amount, then say what it is. It never opens the
 * phone's keyboard, and each choice shows what it would do before you tap it.
 */
export function HpPad({
  hp,
  maxHp,
  temp,
  afterDamage,
  disabled,
  onDamage,
  onHeal,
  onTemp,
  onClearTemp,
}: {
  hp: number
  maxHp: number
  temp: number
  /** The hit points a hit of this size would leave, temp HP counted. */
  afterDamage: (amount: number) => number
  /** Nothing applies to the dead. */
  disabled: boolean
  onDamage: (amount: number) => void
  onHeal: (amount: number) => void
  onTemp: (amount: number) => void
  onClearTemp: () => void
}) {
  const [digits, setDigits] = useState('')
  const amount = Number(digits || 0)
  const off = !amount || disabled
  return (
    <div className="bg-card grid gap-2 rounded-2xl border-2 border-emerald-400 p-2.5">
      <output
        aria-label="Amount"
        className={cn(
          'bg-muted grid h-[52px] place-items-center rounded-xl text-[32px] font-extrabold tabular-nums',
          !digits && 'text-muted-foreground',
        )}
      >
        {digits || '0'}
      </output>
      <div className="grid grid-cols-3 gap-1.5">
        {DIGITS.map((digit) => (
          <button
            key={digit}
            type="button"
            className={KEY}
            onClick={() => setDigits((current) => (current + digit).slice(0, 3))}
          >
            {digit}
          </button>
        ))}
        <button type="button" className={cn(KEY, 'text-sm')} onClick={() => setDigits('')}>
          Clear
        </button>
        <button
          type="button"
          className={KEY}
          onClick={() => setDigits((current) => (current ? (current + '0').slice(0, 3) : ''))}
        >
          0
        </button>
        <button
          type="button"
          aria-label="Delete last digit"
          className={KEY}
          onClick={() => setDigits((current) => current.slice(0, -1))}
        >
          <Delete aria-hidden className="size-5" />
        </button>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        <Apply
          tone="hurt"
          disabled={off}
          onClick={() => onDamage(amount)}
          preview={amount ? `${hp} → ${afterDamage(amount)}` : ''}
        >
          <Sword aria-hidden /> Damage
        </Apply>
        <Apply
          tone="heal"
          disabled={off}
          onClick={() => onHeal(amount)}
          preview={amount ? `${hp} → ${Math.min(maxHp, hp + amount)}` : ''}
        >
          <Heart aria-hidden /> Heal
        </Apply>
        <Apply
          tone="temp"
          disabled={off}
          onClick={() => onTemp(amount)}
          preview={amount ? (temp ? `${temp} → ${amount}` : `+${amount}`) : ''}
        >
          <ShieldPlus aria-hidden /> Temp HP
        </Apply>
      </div>
      <Hint>
        Type the number, then say what it is. Damage eats{' '}
        <Term at="pad" term="temp">
          temp HP
        </Term>{' '}
        first.
        {temp ? (
          <>
            {' '}
            <button
              type="button"
              onClick={onClearTemp}
              className="cursor-pointer border-b-[1.5px] border-dotted border-current"
            >
              Remove your {temp} temp HP
            </button>
          </>
        ) : null}
      </Hint>
      <TermNote at="pad" />
    </div>
  )
}

/** One of the pad's three answers to "what is this number?", with what it would do. */
function Apply({
  tone,
  disabled,
  preview,
  onClick,
  children,
}: {
  tone: Tone
  disabled: boolean
  preview: string
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'grid h-[60px] cursor-pointer place-items-center content-center gap-px rounded-xl border-2 text-center font-bold disabled:cursor-default disabled:opacity-40',
        TONES[tone],
      )}
    >
      <span className="flex items-center gap-[5px] [&_svg]:size-5">{children}</span>
      <small className="min-h-[15px] text-xs font-semibold tabular-nums opacity-85">
        {preview}
      </small>
    </button>
  )
}
