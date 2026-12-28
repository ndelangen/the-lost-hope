import { ExternalLink, Heart, RotateCcw, ScrollText, Shield, UserMinus } from 'lucide-react'
import type { ReactNode } from 'react'

import { RuleTerm } from '#/components/rule-term'
import { SpellTerm } from '#/components/spell-term'
import { refs } from '#/data/generated/refs'
import type { Ability } from '#/definitions/stat-block'
import { abilityIndex } from '#/lib/ability-index'
import { abilityKey, countedUses } from '#/lib/ability-key'
import type { CombatantView } from '#/lib/dm-encounter'
import { slotKey, type LiveStats, type UseCount } from '#/lib/encounter'
import type { AbilityId } from '#/lib/encounter-combat'
import { hpFraction } from '#/lib/encounter-focus'
import type { SheetInFight } from '#/lib/encounter-live-pcs'
import { pcSpellLinks } from '#/lib/pc-spell-links'
import { cn } from '#/lib/utils'

import { AbilityQuickList } from '../ability-quick-list'
import { AbilityDetail } from './ability-controls'
import { describeReferences } from './ability-text'
import { AbilityEffect, type ApplyEffectActions } from './apply-effect'
import type { CombatStatusActions } from './combat-status'
import { ActionBar, type CombatantActsProps } from './combatant-acts'
import { CombatantPlan } from './combatant-plan'
import { useDensity } from './density'
import { useHpFlash } from './flash'
import { HpBar } from './hp-bar'
import { EditableNumber, HpControl } from './hp-control'
import { IconButton } from './icon-button'
import { LetterControl } from './letter-control'
import {
  SheetSlots,
  SlotAbilityDetail,
  SlotCounts,
  creatureSlots,
  sheetCastingSlots,
  type SlotCasting,
} from './spell-slots'
import { SavingThrows, StatBlockHeadline, StatFacts, StatSource } from './stat-block-sections'

export type UseActions = {
  use: (key: string, count: UseCount) => void
  recharge: (key: string, count: UseCount) => void
  setUses: (key: string, field: 'uses' | 'maxUses', value: number) => void
}

export type CombatantActions = UseActions & {
  setStat: (field: 'hp' | 'maxHp' | 'ac', value: number) => void
  adjustHp: (delta: number) => void
  reset: () => void
  /** Take this combatant out of the fight altogether. */
  remove: () => void
  toggleAbility: (key: string) => void
}

/** The selected combatant's live values, abilities, and saving throws. */
export function CombatantPanel({
  combatant,
  isActive,
  live,
  fromSheet = false,
  sheetSlots,
  slots = [],
  counts,
  openAbility,
  actions,
  status,
  applyEffects,
  addStatus,
  letter,
}: {
  combatant: CombatantView
  isActive: boolean
  live: LiveStats
  /** A PC whose hit points come from their live sheet: the player changes them, not the DM. */
  fromSheet?: boolean
  /** A PC's spell slots from their live sheet, to read. */
  sheetSlots?: SheetInFight['slots']
  /** A creature's own spell slots, 1st level first, which the DM spends. */
  slots?: readonly UseCount[]
  counts: Readonly<Record<string, UseCount | undefined>>
  openAbility: string | undefined
  actions: CombatantActions
  /** Conditions, concentration, and 0 HP for this combatant. */
  status?: ReactNode
  /** Applying an open ability's effect to whoever it hits. */
  applyEffects?: ApplyEffectActions
  /** Starting a condition or concentration by hand, from the panel's actions. */
  addStatus?: Pick<CombatStatusActions, 'addCondition' | 'setConcentration'>
  /** An enemy's letter on the player screen, which the DM may retype. */
  letter?: {
    value: string
    problem: (typed: string) => string | undefined
    set: (letter: string) => void
  }
}) {
  const focus = useDensity() === 'focus'
  const { stats, derived: block } = combatant
  const abilities = stats?.abilities ?? []
  const spellLinks = pcSpellLinks(stats)
  const open = abilities.find((ability) => abilityKey(ability.timing, ability.name) === openAbility)
  // Legendary and lair actions have a row of their own above the roster.
  const quickGroups = stats
    ? abilityIndex(stats).filter((group) => group.key !== 'legendary' && group.key !== 'lair')
    : []
  const usesLeft = Object.fromEntries(
    abilities.map((ability) => [
      ability.key,
      counts[abilityKey(ability.timing, ability.name)]?.uses,
    ]),
  )
  const spellDc = spellcastingDc(abilities)
  const casting: SlotCasting = {
    caster: combatant.name,
    modifier: spellDc && block?.modifier[spellDc.dc],
    // A PC's slots are the player's to spend, on their sheet.
    ...(sheetSlots?.length
      ? { slots: sheetCastingSlots(sheetSlots) }
      : {
          slots: creatureSlots(slots),
          onCast: (level) => actions.use(slotKey(level), slots[level - 1]!),
        }),
  }
  const openKey = open ? abilityKey(open.timing, open.name) : undefined
  const openCount = openKey ? counts[openKey] : undefined
  const useKey = open ? countedUses(open, abilities).key : undefined
  const effect =
    open && applyEffects ? (
      <AbilityEffect
        key={open.key}
        ability={open}
        block={block!}
        source={combatant.id}
        sourceName={combatant.name}
        actions={applyEffects}
      />
    ) : null
  const shared = open && {
    ability: open,
    block: block!,
    spell: spellLinks.byAbility[open.key],
    describe: describeReferences(stats!, block!, counts, actions.use),
  }
  const detail =
    open && useKey && shared ? (
      open.slotSpell ? (
        <SlotAbilityDetail
          key={`${combatant.id}:${open.key}`}
          {...shared}
          casting={casting}
          slotSpell={open.slotSpell}
          stats={stats!}
        >
          {effect}
        </SlotAbilityDetail>
      ) : (
        <AbilityDetail
          {...shared}
          title={open.name}
          uses={
            openCount && {
              count: openCount,
              onUse: () => actions.use(useKey, openCount),
              onRecharge: () => actions.recharge(useKey, openCount),
              onSetUses: (value) => actions.setUses(useKey, 'uses', value),
              onSetMaxUses: (value) => actions.setUses(useKey, 'maxUses', value),
            }
          }
        >
          {effect}
        </AbilityDetail>
      )
    ) : null
  const acts: CombatantActsProps = {
    combatant,
    onAdjustHp:
      combatant.tracked && !fromSheet && live.hp !== undefined ? actions.adjustHp : undefined,
    status: addStatus,
    casterDc: spellDc && (spellDc.printed ?? block?.saveDc[spellDc.dc]),
    casting,
    effects: applyEffects,
    fromSheet,
  }
  return (
    <section
      aria-labelledby="combatant-heading"
      className="border-border bg-card grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4 rounded-xl border p-4"
    >
      <header className="flex items-start justify-between gap-2">
        <div>
          <p className="text-muted-foreground text-xs font-semibold uppercase">{combatant.kind}</p>
          <div className="flex items-center gap-2">
            {letter ? (
              <LetterControl
                key={combatant.id}
                name={combatant.name}
                letter={letter.value}
                problem={letter.problem}
                onCommit={letter.set}
              />
            ) : null}
            <h2
              id="combatant-heading"
              className={cn('font-bold tracking-tight', focus ? 'text-2xl' : 'text-xl')}
            >
              {combatant.name}
            </h2>
          </div>
          {stats && block ? <StatBlockHeadline stats={stats} block={block} /> : null}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {combatant.sheetUrl ? (
            <a
              href={combatant.sheetUrl}
              target="_blank"
              rel="noreferrer"
              className="border-border hover:bg-muted flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold"
            >
              <ScrollText aria-hidden className="size-4" />
              Character sheet
              <ExternalLink aria-hidden className="text-muted-foreground size-3.5" />
            </a>
          ) : null}
          {combatant.tracked && !fromSheet ? (
            <IconButton
              label="Reset to starting HP and uses"
              size="sm"
              tone="ghost"
              onClick={actions.reset}
            >
              <RotateCcw aria-hidden />
            </IconButton>
          ) : null}
          <IconButton
            label={`Remove ${combatant.name} from the fight`}
            size="sm"
            tone="ghost"
            onClick={actions.remove}
          >
            <UserMinus aria-hidden />
          </IconButton>
          {isActive ? (
            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
              Current turn
            </span>
          ) : null}
        </div>
      </header>

      {combatant.source ? <CombatantPlan source={combatant.source} /> : null}

      {combatant.tracked ? (
        <div className="flex flex-wrap items-start gap-3">
          {fromSheet ? (
            <SheetHp key={combatant.id} live={live} />
          ) : (
            <HpControl
              // Its own per combatant, so picking another one is no change in hit points.
              key={combatant.id}
              name={combatant.name}
              live={live}
              onAdjust={actions.adjustHp}
              onSet={actions.setStat}
              // The action bar holds damage and healing with everything else.
              quickEntry={false}
            />
          )}
          <div className="flex flex-wrap items-center gap-3">
            <div
              // As tall as the HP counter beside it, so both read at a glance.
              className={cn(
                'border-border bg-card flex items-center gap-2 pr-1 pl-3',
                focus ? 'h-14 rounded-xl border-2' : 'h-10 rounded-lg border',
              )}
            >
              <Shield
                aria-hidden
                className={cn('text-muted-foreground', focus ? 'size-7' : 'size-5')}
              />
              <span className="text-muted-foreground text-sm font-medium">
                <RuleTerm rule={refs.rules.armor_class} />
              </span>
              <EditableNumber
                label={`Armor class of ${combatant.name}`}
                value={live.ac}
                min={0}
                onCommit={(value) => actions.setStat('ac', value)}
                className={cn(
                  'font-bold tabular-nums',
                  focus ? 'h-11 w-16 text-3xl' : 'h-8 w-10 text-lg',
                )}
              />
            </div>
            {sheetSlots?.length ? <SheetSlots slots={sheetSlots} /> : null}
            {slots.length ? (
              <SlotCounts
                caster={combatant.name}
                slots={slots}
                onSet={(level, field, value) => actions.setUses(slotKey(level), field, value)}
              />
            ) : null}
          </div>
        </div>
      ) : null}

      {status}

      {/* Keyed by combatant, so an open picker never follows the DM to another creature. */}
      <ActionBar key={combatant.id} {...acts} />

      {abilities.length > 0 ? (
        <div className="grid gap-2">
          <AbilityQuickList
            groups={quickGroups}
            current={open?.key}
            usesLeft={usesLeft}
            onSelect={(entry) => {
              const ability = abilities.find((candidate) => candidate.key === entry.key)
              if (ability) actions.toggleAbility(abilityKey(ability.timing, ability.name))
            }}
            detail={detail}
          />
        </div>
      ) : null}

      {spellLinks.unwritten.length ? (
        <p className={cn('leading-relaxed', focus ? 'text-base' : 'text-sm')}>
          <span className="text-muted-foreground font-semibold">Also knows: </span>
          {spellLinks.unwritten.map((spell, index) => (
            <span key={spell.key}>
              {index ? ', ' : null}
              <SpellTerm spell={spell} />
            </span>
          ))}
        </p>
      ) : null}

      {stats && block ? (
        <>
          <SavingThrows block={block} />
          <StatFacts stats={stats} block={block} />
          <StatSource stats={stats} />
        </>
      ) : null}
    </section>
  )
}

/** A PC's hit points as their sheet has them: the player applies damage and healing there. */
function SheetHp({ live }: { live: LiveStats }) {
  const focus = useDensity() === 'focus'
  const fraction = hpFraction(live)
  const box = useHpFlash<HTMLDivElement>(live.hp)
  return (
    <div
      ref={box}
      className={cn(
        'border-border bg-card grid content-center gap-1 px-3',
        focus ? 'h-14 min-w-44 rounded-xl border-2' : 'h-10 min-w-32 rounded-lg border',
      )}
    >
      <p className="flex items-baseline gap-1.5">
        <Heart aria-hidden className="text-muted-foreground size-4 self-center" />
        <span className={cn('font-bold tabular-nums', focus ? 'text-2xl' : 'text-lg')}>
          {live.hp}
        </span>
        <span className="text-muted-foreground text-sm tabular-nums">/ {live.maxHp}</span>
        {live.temp ? (
          <span className="text-sm font-semibold text-sky-700 tabular-nums dark:text-sky-400">
            +{live.temp} temp
          </span>
        ) : null}
        <span className="text-muted-foreground ml-auto pl-2 text-xs">on their sheet</span>
      </p>
      {fraction === undefined ? null : <HpBar fraction={fraction} />}
    </div>
  )
}

/** The save DC a caster's spellcasting trait names, and so the ability it casts with. */
function spellcastingDc(abilities: readonly Ability[]) {
  return abilities
    .find(
      (ability) => ability.key === 'spellcasting' || /spellcasting|pact magic/i.test(ability.name),
    )
    ?.text.find(
      (candidate): candidate is { dc: AbilityId; printed?: number } =>
        typeof candidate === 'object' && 'dc' in candidate,
    )
}
