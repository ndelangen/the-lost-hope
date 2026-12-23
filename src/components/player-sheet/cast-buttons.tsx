import { Focus } from 'lucide-react'

import { suggestedCast, type CastOption } from '#/lib/player-sheet'
import type { SheetSpell } from '#/lib/player-sheet-build'

import { PlayButton } from './controls'
import { GROUP_LOOK } from './groups'
import { Hint } from './layout'
import { showConcentration } from './tab-props'
import { Term, TermNote } from './terms'

const HOW = { free: 'Free cast', ritual: 'As a ritual' } as const

/** What the spell does cast this way, where the level can matter. */
function doesAt(spell: SheetSpell, { kind, level }: CastOption) {
  const does = spell.atLevel?.[level]
  if (does) return does
  return (kind === 'slot' || kind === 'pact') && level > spell.level
    ? `Same as level ${spell.level}`
    : undefined
}

/**
 * The ways to cast one spell right now, one button each: the free cast, the ritual, the Pact Magic
 * slot and every slot level that fits, with what is left of it and what the spell does at that
 * level. The cheapest way has the spell's group colour. A concentration spell says what casting it
 * does to the spell you are holding.
 */
export function CastButtons({
  at,
  spell,
  options,
  concentratingOn,
  onCast,
}: {
  /** Names where its rule words explain themselves. */
  at: string
  spell: SheetSpell
  options: readonly CastOption[]
  /** The spell being concentrated on, which casting a concentration spell would end. */
  concentratingOn?: string
  onCast: (kind: CastOption['kind'], level: number) => void
}) {
  const best = suggestedCast(options)
  const pact = options.some((option) => option.kind === 'pact')
  const { Icon, tone } = GROUP_LOOK[spell.group]
  // A cantrip or an at-will spell never runs out, so it shows no count.
  const unlimited = spell.level === 0 || Boolean(spell.atWill)
  return (
    <div className="grid gap-1.5">
      {spell.concentration ? (
        concentratingOn ? (
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[10px] border border-purple-400/50 bg-purple-400/10 px-2.5 py-1.5 text-sm">
            <span className="min-w-0 flex-1">
              <Focus aria-hidden className="mr-1 inline size-4 align-[-3px]" />
              You’re concentrating on <b>{concentratingOn}</b>. Casting {spell.name} ends that.
            </span>
            <button
              type="button"
              onClick={showConcentration}
              className="cursor-pointer font-bold underline underline-offset-2"
            >
              Show it
            </button>
          </p>
        ) : (
          <>
            <Hint>
              This starts{' '}
              <Term at={`${at}-conc`} term="conc">
                concentration
              </Term>
              .
            </Hint>
            <TermNote at={`${at}-conc`} />
          </>
        )
      ) : null}
      {best ? null : (
        <p className="text-sm">
          No{' '}
          <Term at={at} term="slot">
            slot
          </Term>{' '}
          left for this.{' '}
          {pact
            ? 'Pact Magic slots come back after a short rest.'
            : 'Slots come back after a long rest.'}
        </p>
      )}
      <div className="grid gap-1.5">
        {options.map((option) => {
          const none = option.left <= 0
          const does = none || option.kind === 'ritual' ? undefined : doesAt(spell, option)
          return (
            <PlayButton
              key={`${option.kind}:${option.level}`}
              size="sm"
              tone={option === best ? tone : undefined}
              disabled={none}
              onClick={() => onCast(option.kind, option.level)}
              className="grid min-h-12 grid-cols-[1fr_auto] items-center justify-normal gap-x-2 gap-y-0.5 py-1.5 text-left"
            >
              <span className="flex items-center gap-1.5">
                <Icon aria-hidden />
                {option.kind === 'slot'
                  ? `Level ${option.level} slot`
                  : option.kind === 'pact'
                    ? `Level ${option.level} pact slot`
                    : option.kind === 'free' && unlimited
                      ? 'Cast it'
                      : HOW[option.kind]}
              </span>
              <small className="text-muted-foreground text-xs font-semibold tabular-nums">
                {option.kind === 'ritual'
                  ? '10 minutes longer, no slot'
                  : option.kind === 'free' && unlimited
                    ? spell.level === 0
                      ? 'A cantrip: no slot'
                      : 'No slot, as often as you like'
                    : none
                      ? 'None left'
                      : `${option.left} of ${option.max} left`}
              </small>
              {does ? <span className="col-span-2 text-[13px] font-semibold">{does}</span> : null}
            </PlayButton>
          )
        })}
      </div>
      <TermNote at={at} />
    </div>
  )
}
