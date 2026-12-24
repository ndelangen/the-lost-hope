import { Focus } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { CastLevelToggle } from '#/components/cast-level-toggle'
import { suggestedCast, type CastOption } from '#/lib/player-sheet'
import type { SheetSpell } from '#/lib/player-sheet-build'
import { changesAc } from '#/lib/player-sheet-rolls'

import { PlayButton } from './controls'
import { GROUP_LOOK } from './groups'
import { Hint } from './layout'
import { showConcentration } from './tab-props'
import { Term, TermNote } from './terms'

const idOf = ({ kind, level }: CastOption) => `${kind}:${level}`

const TOGGLE_LABEL = {
  slot: (level: number) => `Level ${level}`,
  pact: (level: number) => `Pact, level ${level}`,
  free: () => 'Free',
  ritual: () => 'Ritual',
} as const satisfies Record<CastOption['kind'], (level: number) => string>

const CAST_LABEL = {
  slot: (level: number) => `Cast at level ${level}`,
  pact: (level: number) => `Cast with a level ${level} pact slot`,
  free: () => 'Cast it free',
  ritual: () => 'Cast as a ritual',
} as const satisfies Record<CastOption['kind'], (level: number) => string>

/** What the spell does cast this way, where the level can matter. */
function doesAt(spell: SheetSpell, { level }: CastOption) {
  return (
    spell.atLevel?.[level]?.does ??
    (level > spell.level ? `Same as at level ${spell.level}` : undefined)
  )
}

/**
 * Casting one spell: pick the free cast, the ritual, the Pact Magic slot or a slot level on top,
 * see what the spell does that way, then cast it. A concentration spell says what casting it does
 * to the spell you are holding. A spell that changes AC and can go on anyone asks who it is on.
 */
export function CastButtons({
  at,
  spell,
  options,
  concentratingOn,
  onCast,
  children,
}: {
  /** Names where its rule words explain themselves. */
  at: string
  spell: SheetSpell
  options: readonly CastOption[]
  /** The spell being concentrated on, which casting a concentration spell would end. */
  concentratingOn?: string
  /** `onYou` when the spell changes your AC and is on yourself. */
  onCast: (kind: CastOption['kind'], level: number, onYou: boolean) => void
  /** The rest of the spell, as it is cast the chosen way. */
  children?: (chosen: CastOption | undefined) => ReactNode
}) {
  const [picked, setPicked] = useState<string>()
  const [other, setOther] = useState(false)
  const best = suggestedCast(options)
  const protects = changesAc(spell.key)
  const asks = protects && spell.entry.range !== 'Self'
  const chosen = options.find((option) => idOf(option) === picked) ?? best ?? options[0]
  const pact = options.some((option) => option.kind === 'pact')
  const { Icon, tone } = GROUP_LOOK[spell.group]
  // A cantrip or an at-will spell never runs out, so it shows no count.
  const unlimited = spell.level === 0 || Boolean(spell.atWill)
  const does = chosen && doesAt(spell, chosen)
  return (
    <div className="grid gap-2">
      {options.length > 1 && chosen ? (
        <CastLevelToggle
          spell={spell.name}
          levels={options.map((option) => ({
            id: idOf(option),
            label: TOGGLE_LABEL[option.kind](option.level),
            left:
              option.kind === 'ritual' || (option.kind === 'free' && unlimited)
                ? 'no slot'
                : `${option.left} left`,
            out: option.left <= 0,
          }))}
          chosen={idOf(chosen)}
          onChoose={setPicked}
        />
      ) : null}
      {does ? (
        <p aria-live="polite" className="text-[17px] leading-snug font-bold">
          {does}
        </p>
      ) : null}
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
      {asks ? (
        <fieldset
          aria-label={`Who is ${spell.name} on?`}
          className="m-0 grid min-w-0 grid-cols-2 gap-2 border-0 p-0"
        >
          {[false, true].map((someone) => (
            <PlayButton
              key={String(someone)}
              size="sm"
              aria-pressed={other === someone}
              variant={other === someone ? 'primary' : 'filled'}
              onClick={() => setOther(someone)}
            >
              {someone ? 'On someone else' : 'On me'}
            </PlayButton>
          ))}
        </fieldset>
      ) : null}
      {chosen ? (
        <PlayButton
          block
          tone={tone}
          disabled={chosen.left <= 0}
          onClick={() => {
            // Keep showing what was cast, even when that was the last slot of its level.
            setPicked(idOf(chosen))
            onCast(chosen.kind, chosen.level, protects && !(asks && other))
          }}
          className="justify-between text-left"
        >
          <span className="flex items-center gap-1.5">
            <Icon aria-hidden />
            {chosen.kind === 'free' && unlimited
              ? 'Cast it'
              : CAST_LABEL[chosen.kind](chosen.level)}
          </span>
          <small className="text-muted-foreground text-xs font-semibold tabular-nums">
            {chosen.kind === 'ritual'
              ? '10 minutes longer, no slot'
              : chosen.kind === 'free' && unlimited
                ? spell.level === 0
                  ? 'A cantrip: no slot'
                  : 'No slot, as often as you like'
                : chosen.left <= 0
                  ? 'None left'
                  : `${chosen.left} of ${chosen.max} left`}
          </small>
        </PlayButton>
      ) : null}
      <TermNote at={at} />
      {children?.(chosen)}
    </div>
  )
}
