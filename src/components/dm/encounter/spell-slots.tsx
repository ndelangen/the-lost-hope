import { Sparkle } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'

import { RuleTerm } from '#/components/rule-term'
import { refs } from '#/data/generated/refs'
import type { EntityRef } from '#/definitions/kind'
import type { Spell } from '#/definitions/library'
import type { UseCount } from '#/lib/encounter'
import type { SheetInFight } from '#/lib/encounter-live-pcs'
import { loadSpell } from '#/lib/load-spell'
import { atSlotLevel } from '#/lib/spell-levels'
import { cn } from '#/lib/utils'

import { useDensity } from './density'
import { EditableNumber } from './hp-control'
import { ActionButton } from './icon-button'

/** How long the one-slot reminder stays after a cast. */
const REMINDER_MS = 9000

/** The box a combatant's spell slots stand in, beside their hit points and armour. */
function SlotBox({ children }: { children: ReactNode }) {
  const focus = useDensity() === 'focus'
  return (
    <div
      className={cn(
        'border-border bg-card flex flex-wrap items-center gap-x-3 gap-y-1 px-3',
        focus ? 'min-h-14 rounded-xl border-2' : 'min-h-10 rounded-lg border text-sm',
      )}
    >
      <span className="text-muted-foreground flex items-center gap-1.5 text-sm font-medium">
        <Sparkle aria-hidden className="size-4" />
        <RuleTerm rule={refs.rules.spell_slot}>Spell slots</RuleTerm>
      </span>
      {children}
    </div>
  )
}

/** A PC's spell slots as their sheet has them: the player spends them there. */
export function SheetSlots({ slots }: { slots: SheetInFight['slots'] }) {
  return (
    <SlotBox>
      {slots.map(({ name, left, max }) => (
        <span key={name} className={cn('tabular-nums', left === 0 && 'text-muted-foreground')}>
          {name.replace(/ slots$/, '')} <b>{left}</b>/{max}
        </span>
      ))}
      <span className="text-muted-foreground text-xs">on their sheet</span>
    </SlotBox>
  )
}

/** A creature's spell slots by level, which casting spends and the DM can correct. */
export function SlotCounts({
  caster,
  slots,
  onSet,
}: {
  caster: string
  slots: readonly UseCount[]
  onSet: (level: number, field: 'uses' | 'maxUses', value: number) => void
}) {
  return (
    <SlotBox>
      {slots.map((count, index) => {
        const level = index + 1
        return (
          // oxlint-disable-next-line react/no-array-index-key -- slot levels are positional
          <span key={level} className="flex items-center gap-0.5 text-sm">
            <span className="text-muted-foreground mr-0.5">Level {level}</span>
            <EditableNumber
              label={`Level ${level} slots left of ${caster}`}
              value={count.uses}
              min={0}
              onCommit={(value) => onSet(level, 'uses', value)}
              className="h-8 w-8 text-base font-bold tabular-nums"
            />
            <span className="text-muted-foreground">/ {count.maxUses}</span>
          </span>
        )
      })}
    </SlotBox>
  )
}

/**
 * Casting a spell from a creature's slots: one button per level that fits, with what is left of it
 * and what the spell does at that level. After a cast on its own turn it says the rule once.
 */
export function SlotCast({
  caster,
  onItsTurn,
  spell: ref,
  slots,
  modifier,
  onCast,
}: {
  caster: string
  /** It takes an action or a bonus action, so it is cast on the caster's own turn. */
  onItsTurn: boolean
  spell: EntityRef<'spell'>
  slots: readonly UseCount[]
  /** The caster's spellcasting modifier, for a spell that adds it. */
  modifier?: number
  onCast: (level: number) => void
}) {
  const [spell, setSpell] = useState<Spell>()
  const [casts, setCasts] = useState(0)
  const [reminding, setReminding] = useState(false)
  useEffect(() => {
    let current = true
    void loadSpell(ref).then((loaded) => current && setSpell(loaded))
    return () => {
      current = false
    }
  }, [ref])
  useEffect(() => {
    if (!casts) return
    const timer = setTimeout(() => setReminding(false), REMINDER_MS)
    return () => clearTimeout(timer)
  }, [casts])
  if (!spell) return null
  const levels = slots.flatMap(({ uses }, index) =>
    index + 1 >= spell.level ? [{ level: index + 1, left: uses }] : [],
  )
  const lowest = levels.find(({ left }) => left > 0)?.level
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-2">
        {levels.map(({ level, left }) => (
          <ActionButton
            key={level}
            tone={level === lowest ? 'primary' : 'outline'}
            disabled={left === 0}
            className="h-auto min-h-12 py-1.5"
            onClick={() => {
              onCast(level)
              setReminding(onItsTurn)
              setCasts((count) => count + 1)
            }}
          >
            <span className="grid justify-items-start text-left leading-tight">
              <span>
                Cast at level {level} · {left === 0 ? 'none left' : `${left} left`}
              </span>
              <span className="text-xs font-normal opacity-80">
                {atSlotLevel(spell, level, modifier) ??
                  (level > spell.level ? `Same as level ${spell.level}` : 'The spell as written')}
              </span>
            </span>
          </ActionButton>
        ))}
      </div>
      <p aria-live="polite" className="text-sm font-semibold empty:hidden">
        {reminding
          ? `That was ${caster}’s one spell slot for this turn. Cantrips are still fine, and a reaction on someone else’s turn can use another.`
          : null}
      </p>
    </div>
  )
}
