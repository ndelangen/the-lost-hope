import { Sparkle, WandSparkles } from 'lucide-react'
import { useEffect, useMemo, useState, type ComponentProps, type ReactNode } from 'react'

import { CastLevelToggle } from '#/components/cast-level-toggle'
import { RuleTerm } from '#/components/rule-term'
import { refs } from '#/data/generated/refs'
import type { EntityRef } from '#/definitions/kind'
import type { Spell } from '#/definitions/library'
import { playableStats } from '#/lib/dm-encounter'
import type { UseCount } from '#/lib/encounter'
import type { SheetInFight } from '#/lib/encounter-live-pcs'
import { loadSpell } from '#/lib/load-spell'
import { abilityAtSlotLevel, atSlotLevel } from '#/lib/spell-levels'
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

/**
 * An ability a creature casts from its slots: the level picked on top changes the numbers in the
 * steps, and Cast spends a slot of that level. After a cast on its own turn it says the
 * one-slot rule once.
 */
export function SlotAbilityDetail({
  caster,
  ability,
  slotSpell,
  stats,
  block,
  slots,
  modifier,
  onCast,
  children,
  ...detail
}: Omit<ComponentProps<typeof AbilityDetail>, 'title' | 'ability' | 'lead' | 'uses'> & {
  caster: string
  ability: AnyStatBlock['abilities'][number]
  /** The library spell the ability writes out. */
  slotSpell: EntityRef<'spell'>
  stats: AnyStatBlock
  slots: readonly UseCount[]
  /** The caster's spellcasting modifier, for a spell that adds it. */
  modifier?: number
  onCast: (level: number) => void
}) {
  const [spell, setSpell] = useState<Spell>()
  const [picked, setPicked] = useState<number>()
  const [casts, setCasts] = useState(0)
  const [reminding, setReminding] = useState(false)
  useEffect(() => {
    let current = true
    void loadSpell(slotSpell).then((loaded) => current && setSpell(loaded))
    return () => {
      current = false
    }
  }, [slotSpell])
  useEffect(() => {
    if (!casts) return
    const timer = setTimeout(() => setReminding(false), REMINDER_MS)
    return () => clearTimeout(timer)
  }, [casts])

  const levels = slots.flatMap(({ uses }, index) =>
    spell && index + 1 >= spell.level ? [{ level: index + 1, left: uses }] : [],
  )
  const chosen =
    levels.find(({ level }) => level === picked) ?? levels.find(({ left }) => left > 0) ?? levels[0]
  const cast = useMemo(() => {
    if (!spell || !chosen || chosen.level === spell.level) return { ability, block }
    const raised = abilityAtSlotLevel(ability, spell, chosen.level)
    const abilities = stats.abilities.map((other) => (other.key === raised.key ? raised : other))
    return { ability: raised, block: playableStats({ ...stats, abilities } as AnyStatBlock) }
    // oxlint-disable-next-line react/exhaustive-deps -- only the chosen level's number matters
  }, [ability, block, stats, spell, chosen?.level])
  const does =
    spell &&
    chosen &&
    (atSlotLevel(spell, chosen.level, modifier) ??
      (chosen.level > spell.level ? `Same as at level ${spell.level}` : undefined))

  return (
    <AbilityDetail
      {...detail}
      title={ability.name}
      ability={cast.ability}
      block={cast.block}
      lead={
        spell && chosen ? (
          <div className="grid gap-2">
            {levels.length > 1 ? (
              <CastLevelToggle
                spell={ability.name}
                levels={levels.map(({ level, left }) => ({
                  id: String(level),
                  label: `Level ${level}`,
                  left: `${left} left`,
                  out: left === 0,
                }))}
                chosen={String(chosen.level)}
                onChoose={(id) => setPicked(Number(id))}
              />
            ) : null}
            {does ? (
              <p aria-live="polite" className="font-bold">
                {does}
              </p>
            ) : null}
          </div>
        ) : null
      }
    >
      {chosen ? (
        <div className="flex flex-wrap items-center gap-3">
          <ActionButton
            tone="primary"
            disabled={chosen.left === 0}
            onClick={() => {
              // Keep showing what was cast, even when that was the last slot of its level.
              setPicked(chosen.level)
              onCast(chosen.level)
              setReminding(ability.timing !== 'reaction')
              setCasts((count) => count + 1)
            }}
          >
            <WandSparkles aria-hidden /> Cast at level {chosen.level}
          </ActionButton>
          <span className="text-muted-foreground text-sm">
            {chosen.left === 0 ? 'No slot of this level left' : `${chosen.left} left`}
          </span>
        </div>
      ) : null}
      <p aria-live="polite" className="text-sm font-semibold empty:hidden">
        {reminding
          ? `That was ${caster}’s one spell slot for this turn. Cantrips are still fine, and a reaction on someone else’s turn can use another.`
          : null}
      </p>
      {children}
    </AbilityDetail>
  )
}
