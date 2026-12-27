import { Focus } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'

import { CastLevelToggle } from '#/components/cast-level-toggle'
import { suggestedCast, type CastOption } from '#/lib/player-sheet'
import type { SheetSpell } from '#/lib/player-sheet-build'
import { EASE } from '#/lib/player-sheet-motion'
import { bonusNow, changesAc, type RollNote } from '#/lib/player-sheet-rolls'
import { differs, type SpellNumber } from '#/lib/spell-rolls'

import { PlayButton } from './controls'
import { GROUP_LOOK } from './groups'
import { Hint } from './layout'
import { castFlourish, pop, useChange } from './motion'
import { rollDiceIn, RollCard } from './roll-card'
import { RollNotes } from './roll-notes'
import { showConcentration } from './tab-props'
import { Term, TermNote } from './terms'

const idOf = ({ kind, level }: CastOption) => `${kind}:${level}`

const NO_NUMBERS: readonly SpellNumber[] = []

const TOGGLE_LABEL = {
  slot: (level: number) => `Level ${level}`,
  pact: (level: number) => `Pact, level ${level}`,
  free: () => 'Free',
  ritual: () => 'Ritual',
} as const satisfies Record<CastOption['kind'], (level: number) => string>

/** What casting this way spends, under the cast button: the dots on top say how many are left. */
function spends({ kind, level, left, max }: CastOption) {
  if (left <= 0) return 'None left'
  if (kind === 'ritual') return '10 minutes longer, no slot'
  if (kind === 'free') return max > 1 ? 'A free cast, no slot' : 'Your free cast, no slot'
  const slot = kind === 'pact' ? 'pact slot' : `level ${level} slot`
  return left === 1 ? `Your last ${slot}` : `Spends a ${slot}`
}

const CAST_LABEL = {
  slot: (level: number) => `Cast at level ${level}`,
  pact: (level: number) => `Cast at level ${level}`,
  free: () => 'Cast it free',
  ritual: () => 'Cast as a ritual',
} as const satisfies Record<CastOption['kind'], (level: number) => string>

/** What the card's numbers are compared with, once you picked another way to cast. */
function comparison(from: CastOption | undefined, to: CastOption, changed: boolean) {
  if (!from) return 'Pick another level to see what it changes.'
  if (from.level === to.level) return 'The same spell: only what it costs you is different.'
  return changed
    ? `Changed from level ${from.level} to level ${to.level}.`
    : `Exactly the same as at level ${from.level}.`
}

/**
 * Casting one spell: read in a line what it does, pick the free cast, the ritual, the Pact Magic
 * slot or a slot level, each with the dots of what is left as the slot line shows them, see what
 * the spell does that way, then cast it: the button says what it spends. A concentration spell says
 * what casting it does to the spell you are holding. A spell that changes AC and can go on anyone
 * asks who it is on.
 */
export function CastButtons({
  at,
  spell,
  options,
  concentratingOn,
  outSaid,
  notes,
  onCast,
  children,
}: {
  /** Names where its rule words explain themselves. */
  at: string
  spell: SheetSpell
  options: readonly CastOption[]
  /** The spell being concentrated on, which casting a concentration spell would end. */
  concentratingOn?: string
  /** Right above, the row already says that no slot is left and what brings one back. */
  outSaid?: boolean
  /** What the things on you do to its attack roll. */
  notes?: readonly RollNote[]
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
  const ways = useRef<HTMLDivElement>(null)
  /** The way picked before this one, to show what is different. */
  const [from, setFrom] = useState<CastOption>()
  const chosenId = chosen && idOf(chosen)
  // The fill pops into the way you pick, not when the spell opens.
  useChange(picked, () => pop(ways.current?.querySelector('[aria-pressed="true"]'), 0.9, EASE.snap))
  const pact = options.some((option) => option.kind === 'pact')
  const { Icon, tone } = GROUP_LOOK[spell.group]
  // A cantrip or an at-will spell never runs out, so it shows no count.
  const unlimited = spell.level === 0 || Boolean(spell.atWill)
  const spendsNothing = ({ kind }: CastOption) =>
    kind === 'ritual' || (kind === 'free' && unlimited)
  const numbersOf = (option: CastOption | undefined) =>
    spell.atLevel[option?.level ?? spell.level]?.numbers ?? NO_NUMBERS
  const numbers = numbersOf(chosen)
  const before = from && numbersOf(from)
  useChange(numbers, (was, now) => {
    if (differs(was, now)) rollDiceIn(ways.current)
  })
  const levels = new Set(options.map(({ level }) => level)).size
  return (
    <div ref={ways} className="grid gap-2">
      {/* What you would be casting comes before how: the full text follows under the button. */}
      {spell.gist ? <p className="text-[15px] leading-snug">{spell.gist}</p> : null}
      {/* A cantrip or an at-will spell alone has nothing to count or pick. */}
      {chosen && (options.length > 1 || !spendsNothing(chosen)) ? (
        <CastLevelToggle
          spell={spell.name}
          levels={options.map((option) => ({
            id: idOf(option),
            label: TOGGLE_LABEL[option.kind](option.level),
            ...(spendsNothing(option)
              ? { note: 'no slot' }
              : { count: { left: option.left, max: option.max } }),
          }))}
          chosen={idOf(chosen)}
          onChoose={(id) => {
            if (id !== chosenId) setFrom(chosen)
            setPicked(id)
          }}
        />
      ) : null}
      <RollCard
        group={spell.group}
        toHit={
          spell.spellAttack && spell.yours ? bonusNow(spell.yours.attack, notes ?? []) : undefined
        }
        numbers={numbers}
        before={before}
        save={
          spell.save && spell.yours ? { dc: spell.yours.saveDc, ability: spell.save } : undefined
        }
        footer={
          chosen && levels > 1 ? (
            <p className="text-muted-foreground bg-muted/50 border-t px-3 py-1.5 text-[13px] font-semibold">
              {comparison(from, chosen, differs(before ?? numbers, numbers))}
            </p>
          ) : undefined
        }
      />
      {notes?.length ? <RollNotes notes={notes} /> : null}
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
      {best || outSaid ? null : (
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
          onClick={(event) => {
            // Keep showing what was cast, even when that was the last slot of its level.
            setPicked(idOf(chosen))
            // The moment of the cast plays on the row's icon, which stays when the row closes.
            castFlourish(
              event.currentTarget.closest('[data-row]')?.querySelector('[data-tile]'),
              spell.group,
              chosen.level,
            )
            onCast(chosen.kind, chosen.level, protects && !(asks && other))
          }}
          className="justify-between text-left"
        >
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <Icon aria-hidden />
            {chosen.kind === 'free' && unlimited
              ? 'Cast it'
              : CAST_LABEL[chosen.kind](chosen.level)}
          </span>
          <small className="text-muted-foreground text-right text-xs font-semibold">
            {chosen.kind === 'free' && unlimited
              ? spell.level === 0
                ? 'A cantrip: no slot'
                : 'No slot, as often as you like'
              : spends(chosen)}
          </small>
        </PlayButton>
      ) : null}
      <TermNote at={at} />
      {children?.(chosen)}
    </div>
  )
}
