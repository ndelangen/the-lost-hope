import { useRef, type ReactNode } from 'react'

import type { ActionGroup } from '#/lib/player-sheet-actions'
import { DURATION, EASE } from '#/lib/player-sheet-motion'
import { changedNumbers, cutAtDice, rolledDice, type SpellNumber } from '#/lib/spell-rolls'
import { signed } from '#/lib/stat-block'
import { cn } from '#/lib/utils'

import { GROUP_LOOK } from './groups'
import { play, pop, useChange, wash, type WashTone } from './motion'
import { TONE_TEXT } from './tones'

const WASH: Record<ActionGroup, WashTone> = { damage: 'hurt', healing: 'heal', utility: 'temp' }

/**
 * A number that just became another one grows into its place. It stays on its own line and never
 * gets noticeably wider than it is, so at no moment does it stand crooked or touch the words
 * next to it.
 */
function growIn(element: Element | null | undefined) {
  play(
    element,
    {
      full: [
        { opacity: 0.1, transform: 'scale(0.5)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      calm: [{ opacity: 0.2 }, { opacity: 1 }],
    },
    { duration: DURATION.moment, easing: EASE.thunk },
  )
}

/** Marks what changed inside `root` as it changes: the numbers land and their lines light up. */
function showChanges(root: Element | null, group: ActionGroup) {
  for (const row of root?.querySelectorAll('[data-changed]') ?? []) {
    wash(row, WASH[group], 0.55)
    growIn(row.querySelector('[data-value]'))
    // It grows into its place, so it stays inside the card's edge.
    pop(row.querySelector('[data-change]'), 0.4)
  }
}

/** One line of the card: the number big, and what it is next to it. The lines share their columns. */
function Line({
  value,
  says,
  when,
  change,
  small,
  className,
}: {
  value?: string
  says: string
  when?: string
  /** What is different from the level before: "+1d8", or empty when no number says it. */
  change?: string
  small?: boolean
  className?: string
}) {
  return (
    <li
      data-changed={change === undefined ? undefined : ''}
      className="relative col-span-3 grid grid-cols-subgrid items-center px-3 py-2"
    >
      {value ? (
        <b
          data-value
          className={cn(
            'origin-left leading-tight whitespace-nowrap tabular-nums',
            small ? 'text-lg' : 'text-[28px]',
            className,
          )}
        >
          {value}
        </b>
      ) : null}
      <span
        className={cn(
          'min-w-0 leading-tight',
          // The words take the room of what isn't there: the number, or the difference.
          !value && !change ? 'col-span-3' : !value || !change ? 'col-span-2' : '',
        )}
      >
        <span className="block text-[15px] font-semibold">{says}</span>
        {when ? <span className="text-muted-foreground block text-[13px]">{when}</span> : null}
      </span>
      {change ? (
        <b
          data-change
          className="bg-foreground text-background rounded-full px-2 py-0.5 text-sm whitespace-nowrap tabular-nums"
        >
          {change}
        </b>
      ) : null}
    </li>
  )
}

/**
 * What to roll, big enough to find at a glance: the d20 to hit, the dice, and the save the targets
 * make. After another level was picked, the numbers that differ from the level before grow into
 * place and keep a mark of the difference.
 */
export function RollCard({
  group,
  toHit,
  numbers,
  before,
  save,
  footer,
}: {
  group: ActionGroup
  /** What to add to the d20 of the attack roll, with what is on you worked in. */
  toHit?: number
  numbers: readonly SpellNumber[]
  /** The numbers that showed before these, once another way was picked. */
  before?: readonly SpellNumber[]
  /** The save its targets make against your DC. */
  save?: { dc: number; ability: string }
  /** A last line under the numbers, such as what they are compared with. */
  footer?: ReactNode
}) {
  const list = useRef<HTMLUListElement>(null)
  const shown = before ? changedNumbers(before, numbers) : numbers
  useChange(numbers, () => showChanges(list.current, group))
  const colour = TONE_TEXT[GROUP_LOOK[group].tone]
  if (!numbers.length && toHit === undefined && !save) return footer ?? null
  return (
    <div className="bg-card overflow-hidden rounded-xl border">
      <ul
        ref={list}
        aria-label="What to roll"
        aria-live="polite"
        className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3 divide-y"
      >
        {toHit === undefined ? null : <Line value={`d20 ${signed(toHit)}`} says="to hit" />}
        {shown.map((number, index) => (
          <Line
            // oxlint-disable-next-line react/no-array-index-key -- a line keeps its place at every level
            key={index}
            {...number}
            small={!number.roll}
            className={number.roll ? colour : undefined}
          />
        ))}
        {save ? (
          <Line small value={`DC ${save.dc}`} says={`They roll a ${save.ability} save`} />
        ) : null}
      </ul>
      {footer}
    </div>
  )
}

/** Rules text with the dice in it standing out: all of them, or only the ones you roll. */
export function diceMarked(group: ActionGroup, numbers?: readonly SpellNumber[]) {
  const colour = TONE_TEXT[GROUP_LOOK[group].tone]
  return (text: string): ReactNode =>
    cutAtDice(text).map((part, index) =>
      index % 2 && (!numbers || rolledDice(numbers, part)) ? (
        <b
          // oxlint-disable-next-line react/no-array-index-key -- parts of one line keep their order
          key={index}
          data-dice
          className={cn('inline-block text-[1.2em] leading-none whitespace-nowrap', colour)}
        >
          {part}
        </b>
      ) : (
        part
      ),
    )
}

/** The dice in the text change with the card's: they grow into place, clear of the words around. */
export function rollDiceIn(root: Element | null) {
  for (const dice of root?.querySelectorAll('[data-dice]') ?? []) growIn(dice)
}
