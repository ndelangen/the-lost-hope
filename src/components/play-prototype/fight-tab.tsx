import { Minus, Plus, Sparkles } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { AbilityTextView } from '#/components/dm/encounter/ability-text'
import { ABILITY_ICONS } from '#/lib/ability-icons'
import {
  addCondition,
  adjustUses,
  cast,
  castOptions,
  CURE_POISON_COST,
  curePoison,
  endEffect,
  isPoisoned,
  poolLeft,
  slotsLeft,
  spendPool,
  spendUse,
  usesLeft,
  type PlayEffect,
} from '#/lib/play-prototype'
import { groupByTurnCost, type DesignOptions } from '#/lib/play-prototype-options'
import type { Sheet, SheetAbility, SheetAttack, SheetSpell } from '#/lib/play-prototype-sheet'
import { signed } from '#/lib/stat-block'
import { cn } from '#/lib/utils'

import { Pips, PlayButton, RoundButton } from './controls'
import { EffectsSection } from './effects-section'
import { DetailRow, Hint, Inline, RowList, SheetSection } from './layout'
import { SlotStrip } from './slot-strip'
import { SpellRow } from './spell-row'
import { COLUMN, type TabProps } from './tab-props'
import { Term, TermNote } from './terms'

function AbilityIcon({ icon }: { icon: string }) {
  const Icon = ABILITY_ICONS[icon] ?? Sparkles
  return <Icon aria-hidden />
}

function AbilityText({ ability, sheet }: { ability: SheetAbility; sheet: Sheet }) {
  return (
    <p>
      <AbilityTextView text={ability.text} block={sheet.block} />
    </p>
  )
}

type Pool = Sheet['healingPools'][number]
type Usable = Sheet['usable'][number]

/**
 * The Fight tab: what is on you right now, the things you can run out of, your attacks, what is
 * always on, and the numbers you add to a saving throw. The design options decide whether the
 * prepared spells show here too, and whether the tab is laid out by kind or by what a thing costs
 * you on your turn.
 */
export function FightTab({
  sheet,
  state,
  open,
  onOpen,
  act,
  quiet,
  conditions,
  describeEffect,
  spellsPlace,
  effectEnding,
}: TabProps & {
  /** The conditions a player can mark on themselves. */
  conditions: readonly { key: string; name: string }[]
  /** What an effect does, from wherever it came from. */
  describeEffect: (effect: PlayEffect) => ReactNode
  /** The design option: where prepared spells live. */
  spellsPlace: DesignOptions['spells']
  /** The design option: who ends an effect the DM put on you. */
  effectEnding: DesignOptions['effects']
}) {
  const [points, setPoints] = useState(5)
  const poisoned = state.effects.some(isPoisoned)
  const concentratingOn = state.concentration
    ? sheet.sheetSpells[state.concentration.spell]?.name
    : undefined
  const freeSpells = sheet.alwaysPrepared.map((key) => sheet.sheetSpells[key]!)
  const prepared = sheet.known
    .filter((key) => state.prepared.includes(key))
    .map((key) => sheet.sheetSpells[key]!)
    .toSorted((left, right) => left.level - right.level || left.name.localeCompare(right.name))
  const slots = sheet.slots.map((max, index) => ({
    level: index + 1,
    left: slotsLeft(state, sheet, index + 1),
    max,
  }))

  const spellRow = (spell: SheetSpell) => (
    <SpellRow
      key={spell.key}
      id={`limited:${spell.key}`}
      spell={spell}
      open={open}
      onOpen={onOpen}
      options={castOptions(state, sheet, spell.key)}
      concentratingOn={concentratingOn}
      onCast={(kind, level) => act((current) => cast(current, sheet, spell.key, kind, level))}
    />
  )

  const poolRow = (pool: Pool) => {
    const left = poolLeft(state, sheet, pool.key)
    const amount = Math.max(left > 0 ? 1 : 0, Math.min(points, left))
    const useId = `pool:${pool.key}:use`
    const infoId = `pool:${pool.key}:info`
    const step = (by: number) => setPoints(Math.max(1, Math.min(left, amount + by)))
    return (
      <DetailRow
        key={pool.key}
        icon={<AbilityIcon icon={pool.icon} />}
        name={pool.name}
        sub={
          <>
            <span className="tabular-nums">
              {left} of {pool.max}
            </span>{' '}
            points left · {pool.when}
          </>
        }
        open={open === infoId}
        onToggle={() => onOpen(infoId)}
        right={
          <PlayButton
            size="sm"
            tone="heal"
            disabled={left <= 0}
            aria-expanded={open === useId}
            onClick={() => {
              setPoints(Math.min(5, left))
              onOpen(useId)
            }}
          >
            Use
          </PlayButton>
        }
      >
        {open === useId ? (
          <Inline>
            <h3 className="text-[15px] font-extrabold">How many points?</h3>
            <div className="flex items-center justify-center gap-2">
              <PlayButton size="sm" onClick={() => step(-5)}>
                −5
              </PlayButton>
              <RoundButton aria-label="One less" onClick={() => step(-1)}>
                <Minus aria-hidden />
              </RoundButton>
              <b className="min-w-[52px] text-center text-[30px] tabular-nums">{amount}</b>
              <RoundButton aria-label="One more" onClick={() => step(1)}>
                <Plus aria-hidden />
              </RoundButton>
              <PlayButton size="sm" onClick={() => step(5)}>
                +5
              </PlayButton>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <PlayButton
                tone="heal"
                disabled={!amount || state.dead}
                onClick={() =>
                  act((current) => spendPool(current, sheet, pool.key, amount, 'self'))
                }
              >
                Heal yourself {amount}
              </PlayButton>
              <PlayButton
                disabled={!amount}
                onClick={() =>
                  act((current) => spendPool(current, sheet, pool.key, amount, 'other'))
                }
              >
                Heal someone else {amount}
              </PlayButton>
            </div>
            {pool.curesPoison ? (
              <PlayButton
                block
                disabled={left < CURE_POISON_COST}
                onClick={() => act((current) => curePoison(current, sheet, pool.key))}
              >
                {poisoned
                  ? `End your Poisoned (costs ${CURE_POISON_COST})`
                  : `End someone’s Poisoned (costs ${CURE_POISON_COST})`}
              </PlayButton>
            ) : null}
          </Inline>
        ) : null}
        {open === infoId ? (
          <Inline>
            <AbilityText ability={pool} sheet={sheet} />
            <Hint>
              A{' '}
              <Term at={infoId} term="pool">
                pool
              </Term>{' '}
              of {pool.max} points. It refills after a long rest.
            </Hint>
            <TermNote at={infoId} />
          </Inline>
        ) : null}
      </DetailRow>
    )
  }

  const usableRow = (ability: Usable) => {
    const limited = sheet.limited[ability.key]!
    const left = usesLeft(state, sheet, ability.key)
    const infoId = `use:${ability.key}:info`
    return (
      <DetailRow
        key={ability.key}
        icon={<AbilityIcon icon={ability.icon} />}
        name={ability.name}
        sub={
          <>
            <span className="tabular-nums">
              {left} of {limited.max}
            </span>{' '}
            {limited.max === 1 ? 'use' : 'uses'} left · {ability.when}
          </>
        }
        open={open === infoId}
        onToggle={() => onOpen(infoId)}
        right={
          <PlayButton
            size="sm"
            disabled={left <= 0}
            onClick={() =>
              act((current) =>
                spendUse(
                  current,
                  sheet,
                  ability.key,
                  ability.lingers
                    ? {
                        duration: ability.lingers,
                        about: { kind: 'ability', key: ability.key },
                      }
                    : undefined,
                ),
              )
            }
          >
            Use
          </PlayButton>
        }
      >
        {open === infoId ? (
          <Inline>
            <AbilityText ability={ability} sheet={sheet} />
            <div className="flex items-center gap-2">
              <Hint className="flex-1">
                {backText(limited.shortRest)} Tap a dot to fix the count.
              </Hint>
              <Pips
                max={limited.max}
                left={left}
                label={ability.name}
                onChange={(by) => quiet((current) => adjustUses(current, sheet, ability.key, by))}
              />
            </div>
          </Inline>
        ) : null}
      </DetailRow>
    )
  }

  const automaticRow = (ability: SheetAbility) => {
    const limited = sheet.limited[ability.key]!
    const left = usesLeft(state, sheet, ability.key)
    const infoId = `auto:${ability.key}:info`
    return (
      <DetailRow
        key={ability.key}
        icon={<AbilityIcon icon={ability.icon} />}
        name={ability.name}
        sub={
          <>
            <span className="tabular-nums">
              {left} of {limited.max}
            </span>{' '}
            {limited.max === 1 ? 'use' : 'uses'} left · {ability.when}
          </>
        }
        open={open === infoId}
        onToggle={() => onOpen(infoId)}
        right={
          <Pips
            max={limited.max}
            left={left}
            label={ability.name}
            onChange={(by) => quiet((current) => adjustUses(current, sheet, ability.key, by))}
          />
        }
      >
        {open === infoId ? (
          <Inline>
            <AbilityText ability={ability} sheet={sheet} />
            {sheet.dropToOne === ability.key ? (
              <p>When it happens, a button for it shows with your death saves.</p>
            ) : null}
            <Hint>{backText(limited.shortRest)}</Hint>
          </Inline>
        ) : null}
      </DetailRow>
    )
  }

  const attackRow = (attack: SheetAttack) => {
    const id = `attack:${attack.key}:info`
    return (
      <DetailRow
        key={attack.key}
        icon={<AbilityIcon icon={attack.icon} />}
        name={attack.name}
        sub={
          <span className="tabular-nums">
            {signed(attack.bonus)} to hit · {attack.damage}
          </span>
        }
        open={open === id}
        onToggle={() => onOpen(id)}
      >
        {open === id ? (
          <Inline>
            <AbilityText ability={attack} sheet={sheet} />
          </Inline>
        ) : null}
      </DetailRow>
    )
  }

  const passiveRow = (ability: SheetAbility) => {
    const id = `passive:${ability.key}:info`
    return (
      <DetailRow
        key={ability.key}
        icon={<AbilityIcon icon={ability.icon} />}
        name={ability.name}
        sub="Always on"
        open={open === id}
        onToggle={() => onOpen(id)}
      >
        {open === id ? (
          <Inline>
            <AbilityText ability={ability} sheet={sheet} />
          </Inline>
        ) : null}
      </DetailRow>
    )
  }

  const effects = (
    <EffectsSection
      effects={state.effects}
      ending={effectEnding}
      conditions={conditions}
      open={open}
      onOpen={onOpen}
      describeEffect={describeEffect}
      onEnd={(effect) => act((current) => endEffect(current, effect.id))}
      onAdd={(condition) => act((current) => addCondition(current, condition.key, condition.name))}
    />
  )
  const saves = (
    <SheetSection title="Saving throws">
      <div className="grid grid-cols-6 gap-[5px]">
        {sheet.saves.map((save) => (
          <div
            key={save.id}
            className={cn(
              'bg-card grid place-items-center rounded-xl border py-1.5',
              save.proficient && 'border-primary',
            )}
          >
            <span className="text-muted-foreground text-[11px] font-bold uppercase">
              {save.label}
            </span>
            <b className="text-lg tabular-nums">{signed(save.bonus)}</b>
          </div>
        ))}
      </div>
      <Hint>
        Add this to your d20 when the DM asks for a save. Outlined ones are your strong saves.
      </Hint>
    </SheetSection>
  )

  if (spellsPlace === 'turn') {
    const [first, ...later] = groupByTurnCost([
      ...sheet.attacks.map((attack) => ({ when: attack.when, row: attackRow(attack) })),
      ...sheet.usable.map((ability) => ({ when: ability.when, row: usableRow(ability) })),
      ...sheet.healingPools.map((pool) => ({ when: pool.when, row: poolRow(pool) })),
      ...[...freeSpells, ...prepared].map((spell) => ({ when: spell.time, row: spellRow(spell) })),
    ])
    return (
      <>
        <div className={COLUMN}>
          {effects}
          <SlotStrip slots={slots} />
          {first ? turnGroup(first) : null}
        </div>
        <div className={COLUMN}>
          {later.map(turnGroup)}
          <SheetSection title="Always on, or by itself">
            <RowList>
              {sheet.automatic.map(automaticRow)}
              {sheet.passives.map(passiveRow)}
            </RowList>
          </SheetSection>
          {saves}
          <Hint>Change what’s prepared, or fix a slot count, under Spells below.</Hint>
        </div>
      </>
    )
  }

  return (
    <>
      <div className={COLUMN}>
        {effects}
        <SheetSection title="Things you can run out of">
          <RowList>
            {freeSpells.slice(0, 1).map(spellRow)}
            {sheet.healingPools.map(poolRow)}
            {sheet.usable.map(usableRow)}
            {freeSpells.slice(1).map(spellRow)}
            {sheet.automatic.map(automaticRow)}
          </RowList>
          {spellsPlace === 'tab' ? <Hint>Your other spells are under Spells, below.</Hint> : null}
        </SheetSection>
        {spellsPlace === 'fight' ? (
          <SheetSection
            title="Prepared spells"
            count={
              <span className="tabular-nums">
                {prepared.length} of {sheet.preparedLimit}
              </span>
            }
          >
            <SlotStrip slots={slots} />
            <RowList>
              {prepared.length ? (
                prepared.map(spellRow)
              ) : (
                <li className="bg-muted/60 p-3 text-[15px]">No spells prepared.</li>
              )}
            </RowList>
            <Hint>Change what’s prepared, or fix a slot count, under Spells below.</Hint>
          </SheetSection>
        ) : null}
      </div>

      <div className={COLUMN}>
        <SheetSection title="Attacks">
          <RowList>{sheet.attacks.map(attackRow)}</RowList>
        </SheetSection>
        <SheetSection title="Always on">
          <RowList>{sheet.passives.map(passiveRow)}</RowList>
        </SheetSection>
        {saves}
      </div>
    </>
  )
}

/** Everything that costs the same on your turn, as one list. */
function turnGroup(cost: {
  key: string
  title: string
  hint: string
  entries: { row: ReactNode }[]
}) {
  return (
    <SheetSection key={cost.key} title={cost.title} count={cost.hint}>
      <RowList>{cost.entries.map((entry) => entry.row)}</RowList>
    </SheetSection>
  )
}

function backText(shortRest: 'all' | 'one' | 'none') {
  if (shortRest === 'all') return 'Back after a short rest.'
  if (shortRest === 'one') return 'Back after a long rest; 1 comes back on a short rest.'
  return 'Back after a long rest.'
}
