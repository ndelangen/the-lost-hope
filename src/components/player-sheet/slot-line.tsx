import { ChevronDown, Sparkle, Undo2 } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'

import { SlotPips } from '#/components/slot-pips'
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
  /** On the closed line, as on top of an opened spell: "Level 1", "Pact, level 3". */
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
            short: `Pact, level ${pact.level}`,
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
        short: `Level ${level}`,
        name: `Level ${level}`,
        left: slotsLeft(state, sheet, level),
        max,
        spend: (current: PlayState, by: number) => adjustSlot(current, sheet, level, by),
        giveBack: (current: PlayState) => regain(current, sheet, { slot: level }),
      }
    }),
  ]
}

/** What a dot means and what brings slots back, for the kinds this character has. */
function comesBack({ pact, slots }: TabProps['sheet']) {
  const dot = 'A filled dot is a slot you still have.'
  if (pact && slots.length)
    return `${dot} Pact Magic slots come back after a short rest, the others after a long rest.`
  return `${dot} They all come back after a ${pact ? 'short' : 'long'} rest.`
}

/**
 * Whether a sticky element is stuck right now, and the height it had before: it keeps that room
 * while it shows less, so the page under it doesn't jump.
 */
function useStuck(sticky: boolean) {
  const place = useRef<HTMLDivElement>(null)
  const [fullHeight, setFullHeight] = useState<number>()
  useLayoutEffect(() => {
    if (!sticky) return
    const look = () => {
      const element = place.current
      if (!element) return
      const { position, top } = getComputedStyle(element)
      const stuck =
        position === 'sticky' && element.getBoundingClientRect().top <= Number.parseFloat(top) + 0.5
      setFullHeight((height) => (stuck ? (height ?? element.offsetHeight) : undefined))
    }
    look()
    addEventListener('scroll', look, { passive: true })
    addEventListener('resize', look)
    return () => {
      removeEventListener('scroll', look)
      removeEventListener('resize', look)
      setFullHeight(undefined)
    }
  }, [sticky])
  return { place, fullHeight }
}

/**
 * The spell slots left at every level, on one line above what you can do: a filled dot is a slot
 * you still have. When sticky, it stays under the header once you scroll past it, slimmed down to
 * the levels and their dots. Tap it to fix a count and to read what brings slots back: that opens
 * over the sheet, so nothing below it moves and the spell you have open stays open.
 */
export function SlotLine({
  sheet,
  state,
  act,
  quiet,
  sticky,
}: Pick<TabProps, 'sheet' | 'state' | 'act' | 'quiet'> & { sticky: boolean }) {
  const [isOpen, setOpen] = useState(false)
  const { place, fullHeight } = useStuck(sticky)
  const slim = fullHeight !== undefined
  const rows = slotRows({ sheet, state })
  if (!rows.length) return null
  return (
    // On a phone held sideways, sticking too would leave no room for the list.
    <div
      ref={place}
      style={{ height: fullHeight }}
      className={cn(
        'z-10 -mx-3 -my-2 md:mx-0',
        slim ? 'pointer-events-none' : 'px-3 py-2 md:px-0',
        sticky &&
          'sticky top-[calc(env(safe-area-inset-top)+var(--sheet-header,0px))] [@media(max-height:500px)]:static',
      )}
    >
      <section
        className={cn(
          'relative',
          slim
            ? 'bg-background/95 pointer-events-auto border-b backdrop-blur'
            : 'bg-card rounded-2xl border',
        )}
      >
        <button
          type="button"
          aria-expanded={isOpen}
          aria-label={`Spell slots you have left: ${rows.map(({ name, left, max }) => `${name}, ${left} of ${max}`).join('; ')}. Tap to fix a count.`}
          onClick={() => setOpen((value) => !value)}
          className={cn(
            'flex w-full cursor-pointer items-center gap-2.5 text-left',
            slim ? 'min-h-8 px-4 py-1' : 'min-h-12 px-3 py-1.5',
          )}
        >
          {slim ? null : (
            <>
              <Sparkle aria-hidden className="size-4 shrink-0" />
              <span className="grid shrink-0 leading-tight">
                <b className="text-sm">Spell slots</b>
                <small className="text-muted-foreground text-xs">you have left</small>
              </span>
            </>
          )}
          {/* Each kind reads as it does on top of an opened spell: its name over its dots. */}
          <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1.5">
            {rows.map(({ key, short, left, max }) => (
              <span
                key={key}
                className={cn('leading-tight', slim ? 'flex items-center gap-1.5' : 'grid gap-1')}
              >
                <span
                  className={cn(
                    'text-xs font-bold whitespace-nowrap',
                    left <= 0 && 'text-muted-foreground',
                  )}
                >
                  {short}
                </span>
                <SlotPips left={left} max={max} />
              </span>
            ))}
          </span>
          <ChevronDown
            aria-hidden
            className={cn('text-muted-foreground size-4 shrink-0', isOpen && 'rotate-180')}
          />
        </button>
        {isOpen ? (
          // Over the sheet, and no taller than what is left of a phone's screen under the header.
          <div
            className={cn(
              slim ? 'inset-x-3 md:inset-x-0' : '-inset-x-px',
              'bg-card absolute top-full z-10 mt-1 grid max-h-[45dvh] gap-2 overflow-y-auto overscroll-contain rounded-2xl border pb-3 shadow-lg',
            )}
          >
            <p className="px-3 pt-2 text-sm">{comesBack(sheet)}</p>
            <ul className="divide-border m-0 list-none divide-y border-y p-0">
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
                for you. Tap a dot to fix a count. “+1” gives one back: for a feature that returns a
                slot, or a mis-tap.
              </Hint>
              <TermNote at="slots" />
              <Hint>
                On one turn you can spend only one spell slot. Cantrips and free casts are still
                fine. A reaction on someone else’s turn can use another.
              </Hint>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  )
}
