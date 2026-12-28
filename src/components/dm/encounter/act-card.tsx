import { useLayoutEffect, useRef } from 'react'

import { DamageType } from '#/components/damage-type'
import { actChanges, type ActNumber } from '#/lib/act-numbers'
import { cn } from '#/lib/utils'

import { useDensity } from './density'
import { flash, growIn } from './flash'

/**
 * The numbers of an ability, big enough to find at a glance: to hit or the save, and the average
 * to deal with the dice to roll instead. With `before`, what changed grows into place and keeps a
 * mark of the difference.
 */
export function ActCard({
  numbers,
  before,
}: {
  numbers: readonly ActNumber[]
  /** The numbers that showed before these, once another level was picked. */
  before?: readonly ActNumber[]
}) {
  const focus = useDensity() === 'focus'
  const list = useRef<HTMLUListElement>(null)
  const changes = before ? actChanges(before, numbers) : []
  useLayoutEffect(() => {
    if (!before) return
    for (const row of list.current?.querySelectorAll('[data-changed]') ?? []) {
      flash(row, row.hasAttribute('data-heals') ? 'heal' : 'hurt')
      for (const number of row.querySelectorAll('[data-number]')) growIn(number)
    }
  }, [before])
  if (!numbers.length) return null
  return (
    <ul
      ref={list}
      aria-label="The numbers"
      aria-live="polite"
      className="border-border bg-card divide-border grid w-fit max-w-full grid-cols-[auto_minmax(0,1fr)_auto] gap-x-4 divide-y overflow-hidden rounded-xl border"
    >
      {numbers.map(({ value, says, heals, roll, type, when, note }, index) => {
        const change = changes[index]
        const big = heals || says === 'damage'
        return (
          <li
            // oxlint-disable-next-line react/no-array-index-key -- a line keeps its place at every level
            key={index}
            data-changed={change ? '' : undefined}
            data-heals={heals ? '' : undefined}
            className="col-span-3 grid grid-cols-subgrid items-center px-4 py-2"
          >
            <b
              data-number
              title={note}
              className={cn(
                'origin-left leading-tight whitespace-nowrap tabular-nums',
                big
                  ? cn(
                      heals
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400',
                      focus ? 'text-4xl' : 'text-3xl',
                    )
                  : focus
                    ? 'text-2xl'
                    : 'text-xl',
                note && 'underline decoration-amber-500 decoration-dotted underline-offset-4',
              )}
            >
              {value}
            </b>
            <span className={cn('min-w-0 leading-snug', change ? '' : 'col-span-2')}>
              <span className={cn('block font-semibold', focus ? 'text-lg' : 'text-base')}>
                {roll ? (
                  <>
                    or roll{' '}
                    <span data-number className="inline-block whitespace-nowrap tabular-nums">
                      {roll}
                    </span>{' '}
                  </>
                ) : null}
                {type ? (
                  <>
                    <DamageType type={type} />{' '}
                  </>
                ) : null}
                {roll && type ? null : says}
              </span>
              {when ? <span className="text-muted-foreground block text-sm">{when}</span> : null}
            </span>
            {change ? (
              <b
                data-number
                className="bg-foreground text-background rounded-full px-2.5 py-0.5 whitespace-nowrap tabular-nums"
              >
                {change}
              </b>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}
