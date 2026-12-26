import { Minus, Plus } from 'lucide-react'
import { useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'

import { cn } from '#/lib/utils'

import { tick, useChange } from './motion'
import { TONES, type Tone } from './tones'

/** The sheet's button: thumb-sized, optionally in the colour of the concept it acts on. */
export function PlayButton({
  tone,
  size = 'md',
  variant = 'filled',
  block,
  className,
  ...props
}: ComponentPropsWithoutRef<'button'> & {
  tone?: Tone
  size?: 'sm' | 'md'
  variant?: 'filled' | 'plain' | 'primary'
  /** As wide as its container. */
  block?: boolean
}) {
  return (
    <button
      type="button"
      className={cn(
        'sheet-key border-border inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 text-center leading-tight font-bold active:brightness-110 disabled:cursor-default disabled:opacity-40 [&_svg]:size-5 [&_svg]:shrink-0',
        size === 'sm' ? 'min-h-11 px-3 py-1 text-sm' : 'min-h-12 px-3.5 py-1.5',
        variant === 'filled' && 'bg-muted',
        variant === 'plain' && 'bg-card',
        variant === 'primary' &&
          'sheet-key-metal bg-primary text-primary-foreground border-transparent',
        block && 'flex w-full',
        tone && TONES[tone],
        className,
      )}
      {...props}
    />
  )
}

/** A round one-tap control, for one more or one less. */
export function RoundButton({ className, ...props }: ComponentPropsWithoutRef<'button'>) {
  return (
    <button
      type="button"
      className={cn(
        'sheet-key border-border bg-muted grid size-[46px] shrink-0 cursor-pointer place-items-center rounded-full border-2 active:brightness-110 disabled:cursor-default disabled:opacity-40 [&_svg]:size-5',
        className,
      )}
      {...props}
    />
  )
}

/**
 * A count that ticks when it changes, whoever changed it: it rolls in from below when it went
 * up and from above when it went down.
 */
export function Count({ value, className }: { value: number; className?: string }) {
  const count = useRef<HTMLSpanElement>(null)
  useChange(value, (before, now) => tick(count.current, now > before ? 'up' : 'down'))
  return (
    <span ref={count} className={cn('inline-block tabular-nums', className)}>
      {value}
    </span>
  )
}

/** A count with one less and one more on either side. */
export function Stepper({
  value,
  label,
  onChange,
  min = 0,
}: {
  value: number
  /** What is counted, for screen readers: "Gold", "Javelin". */
  label: string
  onChange: (by: number) => void
  min?: number
}) {
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <RoundButton
        aria-label={`One ${label} less`}
        disabled={value <= min}
        onClick={() => onChange(-1)}
      >
        <Minus aria-hidden />
      </RoundButton>
      <Count value={value} className="min-w-[34px] text-center text-[19px] font-bold" />
      <RoundButton aria-label={`One ${label} more`} onClick={() => onChange(1)}>
        <Plus aria-hidden />
      </RoundButton>
    </div>
  )
}

/** The colour of a dot that is still there. */
const PIP_TONE = {
  plain: 'text-foreground',
  heal: 'text-emerald-500 dark:text-emerald-400',
} as const

/**
 * What is left of something countable, one dot each. Tapping a full dot spends one and tapping
 * an empty dot takes one back, to fix a miscount.
 */
export function Pips({
  max,
  left,
  label,
  tone = 'plain',
  onChange,
}: {
  max: number
  left: number
  /** What a dot is, for screen readers: "Level 1 slot". */
  label: string
  tone?: keyof typeof PIP_TONE
  /** Spend one (1) or take one back (-1). */
  onChange: (spend: 1 | -1) => void
}) {
  return (
    <div className="flex shrink-0 flex-wrap">
      {Array.from({ length: max }, (_, index) => {
        const on = index < left
        return (
          <button
            // oxlint-disable-next-line react/no-array-index-key -- dots are positional
            key={index}
            type="button"
            aria-label={`${label}: ${on ? 'spend one' : 'take one back'}`}
            onClick={() => onChange(on ? 1 : -1)}
            className="grid h-11 w-[38px] cursor-pointer place-items-center"
          >
            <i
              data-on={on ? '' : undefined}
              className={cn(
                'sheet-dot border-input block size-6 rounded-full border-2 border-dashed',
                PIP_TONE[tone],
              )}
            />
          </button>
        )
      })}
    </div>
  )
}

/** A small outlined label: where an effect came from, or what tapping a result does. */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'border-border text-muted-foreground rounded-full border px-1.5 py-px text-[11px] font-bold whitespace-nowrap',
        className,
      )}
    >
      {children}
    </span>
  )
}
