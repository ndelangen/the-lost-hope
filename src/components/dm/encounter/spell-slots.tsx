import { Sparkle, WandSparkles } from 'lucide-react'
import { useEffect, useMemo, useState, type ComponentProps, type ReactNode } from 'react'

import { CastLevelToggle } from '#/components/cast-level-toggle'
import { RuleTerm } from '#/components/rule-term'
import { refs } from '#/data/generated/refs'
import type { EntityRef } from '#/definitions/kind'
import type { Spell } from '#/definitions/library'
import { actNumbers, healingNumbers, type ActNumber } from '#/lib/act-numbers'
import { playableStats } from '#/lib/dm-encounter'
import type { UseCount } from '#/lib/encounter'
import type { SheetInFight } from '#/lib/encounter-live-pcs'
import { loadSpell } from '#/lib/load-spell'
import { abilityAtSlotLevel, atSlotLevel, slotGrowth } from '#/lib/spell-levels'
import type { AnyStatBlock } from '#/lib/stat-block'
import { cn } from '#/lib/utils'

import { AbilityDetail } from './ability-controls'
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

/** The slots a combatant casts from, by level. */
export type SlotCasting = {
  caster: string
  slots: readonly { id: string; label: string; level: number; left: number; max: number }[]
  /** The caster's spellcasting modifier, for a spell that adds it. */
  modifier?: number
  /** Spends a slot. Not given for a PC: the player spends it on their own sheet. */
  onCast?: (level: number) => void
}

/** A creature's own slots, which the DM spends. */
export const creatureSlots = (slots: readonly UseCount[]): SlotCasting['slots'] =>
  slots.map(({ uses, maxUses }, index) => ({
    id: String(index + 1),
    label: `Level ${index + 1}`,
    level: index + 1,
    left: uses,
    // The DM can set more left than the creature starts with.
    max: Math.max(uses, maxUses),
  }))

/** A PC's slots as their sheet has them. */
export const sheetCastingSlots = (slots: SheetInFight['slots']): SlotCasting['slots'] =>
  slots.map(({ name, level, left, max }) => ({
    id: name,
    label: name.startsWith('Pact') ? `Pact, level ${level}` : `Level ${level}`,
    level,
    left,
    max,
  }))

/** The levels a spell can be cast at from these slots, and the one picked. */
export function useSlotLevel(spell: Spell | undefined, casting: SlotCasting | undefined) {
  const [picked, setPicked] = useState<string>()
  const levels =
    spell && spell.level > 0
      ? (casting?.slots ?? []).filter(({ level }) => level >= spell.level)
      : []
  const chosen =
    levels.find(({ id }) => id === picked) ?? levels.find(({ left }) => left > 0) ?? levels[0]
  const does =
    spell &&
    chosen &&
    (atSlotLevel(spell, chosen.level, casting?.modifier) ??
      (chosen.level > spell.level ? `Same as at level ${spell.level}` : undefined))
  return { levels, chosen, does, pick: (id?: string) => setPicked(id) }
}

/** The one-slot rule, said for a moment after a cast that spends a slot on the caster's turn. */
export function useSlotReminder(caster: string) {
  const [casts, setCasts] = useState(0)
  const [reminding, setReminding] = useState(false)
  useEffect(() => {
    if (!casts) return
    const timer = setTimeout(() => setReminding(false), REMINDER_MS)
    return () => clearTimeout(timer)
  }, [casts])
  return {
    /** A reaction is cast on someone else's turn, so it says nothing. */
    afterCast: (reaction: boolean) => {
      setReminding(!reaction)
      setCasts((count) => count + 1)
    },
    reminder: (
      <p aria-live="polite" className="text-sm font-semibold empty:hidden">
        {reminding
          ? `That was ${caster}’s one spell slot for this turn. Cantrips are still fine, and a reaction on someone else’s turn can use another.`
          : null}
      </p>
    ),
  }
}

/** Picks the slot level to cast at and says what the spell does with it. */
export function SlotLevelPicker({
  spell,
  slot: { levels, chosen, does, pick },
  cast = false,
  numbersShown = false,
}: {
  /** The spell's name, for screen readers. */
  spell: string
  slot: ReturnType<typeof useSlotLevel>
  /** It was cast: the level it was cast at stands. */
  cast?: boolean
  /** The dice stand right under this, with what the level changed in them. */
  numbersShown?: boolean
}) {
  return (
    <div className="grid gap-2">
      {levels.length > 1 && chosen && !cast ? (
        <CastLevelToggle
          spell={spell}
          levels={levels.map(({ id, label, left, max }) => ({ id, label, count: { left, max } }))}
          chosen={chosen.id}
          onChoose={pick}
        />
      ) : null}
      {does && !numbersShown ? (
        <p aria-live="polite" className="font-bold">
          {does}
        </p>
      ) : null}
    </div>
  )
}

/**
 * An ability a creature casts from its slots: the level picked on top changes the numbers in the
 * steps, and Cast spends a slot of that level. After a cast on its own turn it says the
 * one-slot rule once.
 */
export function SlotAbilityDetail({
  casting,
  ability,
  slotSpell,
  stats,
  block,
  children,
  ...detail
}: Omit<ComponentProps<typeof AbilityDetail>, 'title' | 'ability' | 'lead' | 'uses'> & {
  casting: SlotCasting
  ability: AnyStatBlock['abilities'][number]
  /** The library spell the ability writes out. */
  slotSpell: EntityRef<'spell'>
  stats: AnyStatBlock
}) {
  const [spell, setSpell] = useState<Spell>()
  const { afterCast, reminder } = useSlotReminder(casting.caster)
  useEffect(() => {
    let current = true
    void loadSpell(slotSpell).then((loaded) => current && setSpell(loaded))
    return () => {
      current = false
    }
  }, [slotSpell])

  const slot = useSlotLevel(spell, casting)
  const { chosen } = slot
  const cast = useMemo(() => {
    if (!spell || !chosen || chosen.level === spell.level) return { ability, block }
    const raised = abilityAtSlotLevel(ability, spell, chosen.level)
    const abilities = stats.abilities.map((other) => (other.key === raised.key ? raised : other))
    return { ability: raised, block: playableStats({ ...stats, abilities } as AnyStatBlock) }
    // oxlint-disable-next-line react/exhaustive-deps -- only the chosen level's number matters
  }, [ability, block, stats, spell, chosen?.level])
  const printed = actNumbers(cast.ability, cast.block.abilities[ability.key]?.summary)
  const numbers = printed.length ? printed : healingNumbers(slot.does)
  const [before, setBefore] = useState<readonly ActNumber[]>()
  const pick = (id?: string) => {
    if (id !== chosen?.id) setBefore(numbers)
    slot.pick(id)
  }

  return (
    <AbilityDetail
      {...detail}
      title={ability.name}
      ability={cast.ability}
      block={cast.block}
      numbers={numbers}
      before={before}
      lead={
        <SlotLevelPicker
          spell={ability.name}
          slot={{ ...slot, pick }}
          numbersShown={
            spell && slotGrowth(spell)?.kind === 'dice' && numbers.some(({ roll }) => roll)
          }
        />
      }
    >
      {chosen ? (
        <div className="flex flex-wrap items-center gap-3">
          <ActionButton
            tone="primary"
            disabled={chosen.left === 0}
            onClick={() => {
              // Keep showing what was cast, even when that was the last slot of its level.
              slot.pick(chosen.id)
              casting.onCast?.(chosen.level)
              afterCast(ability.timing === 'reaction')
            }}
          >
            <WandSparkles aria-hidden /> Cast at level {chosen.level}
          </ActionButton>
          <span className="text-muted-foreground text-sm">
            {chosen.left === 0 ? 'No slot of this level left' : `${chosen.left} left`}
          </span>
        </div>
      ) : null}
      {reminder}
      {children}
    </AbilityDetail>
  )
}
