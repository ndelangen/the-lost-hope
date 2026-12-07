import { Focus } from 'lucide-react'

import { suggestedCast, type CastOption } from '#/lib/player-sheet'
import type { SheetSpell } from '#/lib/player-sheet-build'
import { cn } from '#/lib/utils'

import { PlayButton } from './controls'
import { GROUP_LOOK } from './groups'
import { Hint } from './layout'
import { showConcentration } from './tab-props'
import { Term, TermNote } from './terms'

const HOW = { free: 'Free cast', ritual: 'As a ritual' } as const

/**
 * The ways to cast one spell right now, each a button in the spell's group colour: the free
 * cast, the ritual, the Pact Magic slot and every slot level that fits, with what is left of it. A concentration
 * spell says what casting it does to the spell you are holding.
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
      <div className="grid grid-cols-2 gap-1.5">
        {options.map((option) => {
          const bigger = option.kind !== 'ritual' && option.level > spell.level
          return (
            <PlayButton
              key={`${option.kind}:${option.level}`}
              size="sm"
              tone={option === best ? tone : undefined}
              disabled={option.left <= 0}
              onClick={() => onCast(option.kind, option.level)}
              className={cn(
                'grid justify-items-start gap-0 py-1.5 text-left',
                bigger && 'col-span-2',
              )}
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
                      ? 'A cantrip: no slot, as often as you like'
                      : 'No slot, as often as you like'
                    : `${option.left} of ${option.max} left`}
                {bigger && spell.higherLevels ? ` · ${spell.higherLevels}` : ''}
              </small>
            </PlayButton>
          )
        })}
      </div>
      <TermNote at={at} />
    </div>
  )
}
