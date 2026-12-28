import { ChevronDown, Sparkle, Undo2 } from 'lucide-react'
import { memo, useLayoutEffect, useRef, useState } from 'react'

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
import { Hint, PANEL_PART } from './layout'
import { burnOut, ENTER, useChange } from './motion'
import { useSheetHeaderHeight } from './sheet-header'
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
 * while it shows less, so the page under it doesn't jump. A mark right above the element tells:
 * once the mark has scrolled past the line the element sticks at, it is stuck. The browser watches
 * the mark, so scrolling runs no script.
 */
function useStuck(sticky: boolean) {
  const place = useRef<HTMLDivElement>(null)
  const mark = useRef<HTMLElement>(null)
  const [fullHeight, setFullHeight] = useState<number>()
  // The line it sticks at moves with the header and with the screen's size.
  const headerHeight = useSheetHeaderHeight()
  const [resized, setResized] = useState(0)
  useLayoutEffect(() => {
    if (!sticky) return
    const again = () => setResized((count) => count + 1)
    addEventListener('resize', again)
    return () => removeEventListener('resize', again)
  }, [sticky])
  useLayoutEffect(() => {
    const element = place.current
    if (!sticky || !element || !mark.current) return
    const { position, top } = getComputedStyle(element)
    if (position !== 'sticky') return
    const line = Number.parseFloat(top) || 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        const stuck = !entry.isIntersecting && entry.boundingClientRect.top < line + 1
        setFullHeight((height) => (stuck ? (height ?? element.offsetHeight) : undefined))
      },
      { rootMargin: `${-line}px 0px 0px 0px`, threshold: [0, 1] },
    )
    observer.observe(mark.current)
    return () => {
      observer.disconnect()
      setFullHeight(undefined)
    }
  }, [sticky, headerHeight, resized])
  return { place, mark, fullHeight }
}

/**
 * One kind of slot as coals: a lit bead for each one left. When one is spent, by a cast, by the
 * DM or by fixing the count, its coal flares and goes out.
 */
function Coals({ left, max }: { left: number; max: number }) {
  const coals = useRef<HTMLSpanElement>(null)
  useChange(left, (before, now) => {
    if (now < before) burnOut(coals.current?.querySelectorAll('.slot-pip')[now])
  })
  return (
    // Coals glow in the sheet's ink, whatever colour the words around them have.
    <span ref={coals} className="text-primary inline-flex">
      <SlotPips left={left} max={max} />
    </span>
  )
}

/**
 * The spell slots left at every level, on one line above what you can do: a filled dot is a slot
 * you still have. When sticky, it stays under the header once you scroll past it, slimmed down to
 * the levels and their dots. Tap it to fix a count and to read what brings slots back: that opens
 * over the sheet, so nothing below it moves and the spell you have open stays open.
 */
export const SlotLine = memo(function SlotLine({
  sheet,
  state,
  act,
  quiet,
  sticky,
}: Pick<TabProps, 'sheet' | 'state' | 'act' | 'quiet'> & { sticky: boolean }) {
  const [isOpen, setOpen] = useState(false)
  const { place, mark, fullHeight } = useStuck(sticky)
  const slim = fullHeight !== undefined
  const rows = slotRows({ sheet, state })
  if (!rows.length) return null
  return (
    <>
      {/* The mark sits exactly where the line starts and takes no room in the panel's 18px gaps. */}
      <i ref={mark} aria-hidden className="-mt-2 -mb-[11px] block h-px" />
      {/* On a phone held sideways, sticking too would leave no room for the list. */}
      <div
        ref={place}
        style={{ height: fullHeight }}
        className={cn(
          PANEL_PART,
          'z-10 -mx-3 -my-2 md:mx-0',
          slim ? 'pointer-events-none' : 'px-3 py-2 md:px-0',
          sticky &&
            'sticky top-[calc(env(safe-area-inset-top)+var(--sheet-header,0px))] [@media(max-height:500px)]:static',
        )}
      >
        <section
          data-sheet-bar={slim ? '' : undefined}
          className={cn(
            'relative',
            slim ? 'sheet-plate pointer-events-auto border-b' : 'bg-card rounded-2xl border',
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
                  <Coals left={left} max={max} />
                </span>
              ))}
            </span>
            <ChevronDown
              aria-hidden
              className={cn(
                'sheet-turn text-muted-foreground size-4 shrink-0',
                isOpen && 'rotate-180',
              )}
            />
          </button>
          {isOpen ? (
            // Over the sheet, and no taller than what is left of a phone's screen under the header.
            <div
              ref={ENTER.drop}
              className={cn(
                slim ? 'inset-x-3 md:inset-x-0' : '-inset-x-px',
                'sheet-drop bg-card absolute top-full z-10 mt-1 grid max-h-[45dvh] gap-2 overflow-y-auto overscroll-contain rounded-2xl border pb-3 shadow-lg',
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
                  for you. Tap a dot to fix a count. “+1” gives one back: for a feature that returns
                  a slot, or a mis-tap.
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
    </>
  )
})
