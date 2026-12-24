import { ChevronDown, Sparkle, Undo2 } from 'lucide-react'

import {
  adjustPact,
  adjustSlot,
  pactLeft,
  regain,
  slotsLeft,
  type Change,
  type PlayState,
} from '#/lib/player-sheet'
import { cn } from '#/lib/utils'

import { Pips, PlayButton } from './controls'
import { Hint } from './layout'
import type { TabProps } from './tab-props'
import { Term, TermNote } from './terms'

/** One kind of slot: a spell slot level, or the Pact Magic slots. */
type SlotRow = {
  key: string
  /** On the closed line: "1", "Pact 3". */
  short: string
  /** In the open list, and for screen readers: "Level 1", "Pact Magic, level 3". */
  name: string
  left: number
  max: number
  spend: (state: PlayState, by: number) => PlayState
  giveBack: (state: PlayState) => Change
}

function slotRows({ sheet, state }: Pick<TabProps, 'sheet' | 'state'>): SlotRow[] {
  const { pact } = sheet
  return [
    ...(pact
      ? [
          {
            key: 'pact',
            short: `Pact ${pact.level}`,
            name: `Pact Magic, level ${pact.level}`,
            left: pactLeft(state, sheet),
            max: pact.count,
            spend: (current: PlayState, by: number) => adjustPact(current, sheet, by),
            giveBack: (current: PlayState) => regain(current, sheet, { pact: true }),
          },
        ]
      : []),
    ...sheet.slots.map((max, index) => {
      const level = index + 1
      return {
        key: String(level),
        short: String(level),
        name: `Level ${level}`,
        left: slotsLeft(state, sheet, level),
        max,
        spend: (current: PlayState, by: number) => adjustSlot(current, sheet, level, by),
        giveBack: (current: PlayState) => regain(current, sheet, { slot: level }),
      }
    }),
  ]
}

/** The spell slots left at every level, on one line above what you can do; tap it to fix a count. */
export function SlotLine({ sheet, state, open, onOpen, act, quiet }: TabProps) {
  const rows = slotRows({ sheet, state })
  if (!rows.length) return null
  const isOpen = open === 'slots'
  return (
    <section className="bg-card rounded-2xl border md:col-span-2">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-label={`Spell slots: ${rows.map(({ name, left, max }) => `${name}, ${left} of ${max} left`).join('; ')}. Tap to fix.`}
        onClick={() => onOpen('slots')}
        className="flex min-h-11 w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left text-sm font-semibold"
      >
        <Sparkle aria-hidden className="size-4 shrink-0" />
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3.5 gap-y-1">
          Spell slots
          {rows.map(({ key, short, left, max }) => (
            <span key={key} className="flex items-center gap-1.5">
              <span className="text-muted-foreground tabular-nums">{short}</span>
              <span className="flex gap-0.5">
                {Array.from({ length: max }, (_, index) => (
                  <i
                    // oxlint-disable-next-line react/no-array-index-key -- dots are positional
                    key={index}
                    className={cn(
                      'size-3 rounded-full border',
                      index < left
                        ? 'border-foreground bg-foreground'
                        : 'border-muted-foreground border-dashed',
                    )}
                  />
                ))}
              </span>
            </span>
          ))}
        </span>
        <ChevronDown
          aria-hidden
          className={cn('text-muted-foreground size-4 shrink-0', isOpen && 'rotate-180')}
        />
      </button>
      {isOpen ? (
        <div className="grid gap-2 border-t pb-3">
          <ul className="divide-border m-0 list-none divide-y border-b p-0">
            {rows.map(({ key, name, left, max, spend, giveBack }) => (
              <li key={key} className="flex min-h-11 items-center gap-1 pr-1.5 pl-3">
                <b className="min-w-0 flex-1 text-[15px] leading-tight">
                  {name}{' '}
                  <span className="text-muted-foreground text-[13px] font-semibold tabular-nums">
                    {left} of {max}
                  </span>
                </b>
                <Pips
                  max={max}
                  left={left}
                  label={`${name} slot`}
                  onChange={(by) => quiet((current) => spend(current, by))}
                />
                <PlayButton
                  size="sm"
                  variant="plain"
                  aria-label={`One ${name} slot back`}
                  disabled={left >= max}
                  onClick={() => act(giveBack, { keepOpen: true })}
                >
                  <Undo2 aria-hidden /> +1
                </PlayButton>
              </li>
            ))}
          </ul>
          <div className="grid gap-1.5 px-3">
            <Hint>
              Casting spends a{' '}
              <Term at="slots" term="slot">
                slot
              </Term>{' '}
              for you. “+1” gives one back: for a feature that returns a slot, or a mis-tap.
              {sheet.pact ? ' Pact Magic slots come back after a short rest.' : ''}
            </Hint>
            <TermNote at="slots" />
            <Hint>
              On one turn you can spend only one spell slot. Cantrips and free casts are still fine.
              A reaction on someone else’s turn can use another.
            </Hint>
          </div>
        </div>
      ) : null}
    </section>
  )
}
