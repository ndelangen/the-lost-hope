import { Minus, Plus, Sparkles, TriangleAlert, X } from 'lucide-react'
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
  spendPool,
  spendUse,
  usesLeft,
  type PlayEffect,
} from '#/lib/play-prototype'
import type { Sheet, SheetAbility } from '#/lib/play-prototype-sheet'
import { signed } from '#/lib/stat-block'
import { cn } from '#/lib/utils'

import { Pips, PlayButton, RoundButton, Tag } from './controls'
import { DetailRow, Hint, Inline, RowList, SheetSection } from './layout'
import { SpellRow } from './spell-row'
import { COLUMN, type TabProps } from './tab-props'
import { Term, TermNote } from './terms'
import { TONE_TEXT } from './tones'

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

/**
 * The Fight tab: what is on you right now, the things you can run out of, your attacks, what is
 * always on, and the numbers you add to a saving throw.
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
}: TabProps & {
  /** The conditions a player can mark on themselves. */
  conditions: readonly { key: string; name: string }[]
  /** What an effect does, from wherever it came from. */
  describeEffect: (effect: PlayEffect) => ReactNode
}) {
  const [points, setPoints] = useState(5)
  const have = new Set(state.effects.map((effect) => effect.name))
  const poisoned = state.effects.some(isPoisoned)
  const concentratingOn = state.concentration
    ? sheet.sheetSpells[state.concentration.spell]?.name
    : undefined
  const freeSpells = sheet.alwaysPrepared.map((key) => sheet.sheetSpells[key]!)

  return (
    <>
      <div className={COLUMN}>
        <SheetSection
          title={
            <>
              <TriangleAlert aria-hidden className={TONE_TEXT.cond} /> On you right now
            </>
          }
        >
          {state.effects.length ? (
            <RowList>
              {state.effects.map((effect) => {
                const id = `effect:${effect.id}:info`
                return (
                  <DetailRow
                    key={effect.id}
                    icon={<TriangleAlert aria-hidden className={TONE_TEXT.cond} />}
                    name={effect.name}
                    sub={effect.duration}
                    open={open === id}
                    onToggle={() => onOpen(id)}
                    right={
                      <Tag
                        className={cn(
                          'mr-1.5',
                          effect.by === 'dm' && ['border-amber-400/50', TONE_TEXT.cond],
                        )}
                      >
                        {effect.by === 'dm' ? 'from the DM' : 'added by you'}
                      </Tag>
                    }
                  >
                    {open === id ? (
                      <Inline>
                        {describeEffect(effect)}
                        <Hint>Lasts {effect.duration}.</Hint>
                        <div>
                          <PlayButton
                            size="sm"
                            onClick={() => act((current) => endEffect(current, effect.id))}
                          >
                            <X aria-hidden /> This ended
                          </PlayButton>
                        </div>
                      </Inline>
                    ) : null}
                  </DetailRow>
                )
              })}
            </RowList>
          ) : (
            <Hint>Nothing. Effects your DM puts on you show up here by themselves.</Hint>
          )}
          <PlayButton
            block
            aria-expanded={open === 'effect:add'}
            onClick={() => onOpen('effect:add')}
          >
            <Plus aria-hidden /> Add a condition
          </PlayButton>
          {open === 'effect:add' ? (
            <Inline boxed>
              <Hint>Tap what happened to you. It stays until you tap “This ended”.</Hint>
              <div className="grid grid-cols-2 gap-1.5">
                {conditions.map((condition) => (
                  <button
                    key={condition.key}
                    type="button"
                    disabled={have.has(condition.name)}
                    onClick={() =>
                      act((current) => addCondition(current, condition.key, condition.name))
                    }
                    className={cn(
                      'bg-card min-h-12 cursor-pointer rounded-xl border-2 px-2.5 py-1 text-left text-sm font-semibold disabled:cursor-default disabled:opacity-40',
                      have.has(condition.name) && 'border-amber-400 bg-amber-400/15',
                    )}
                  >
                    {condition.name}
                  </button>
                ))}
              </div>
            </Inline>
          ) : null}
        </SheetSection>

        <SheetSection title="Things you can run out of">
          <RowList>
            {freeSpells.slice(0, 1).map((spell) => (
              <SpellRow
                key={spell.key}
                id={`limited:${spell.key}`}
                spell={spell}
                open={open}
                onOpen={onOpen}
                options={castOptions(state, sheet, spell.key)}
                concentratingOn={concentratingOn}
                onCast={(kind, level) =>
                  act((current) => cast(current, sheet, spell.key, kind, level))
                }
              />
            ))}
            {sheet.healingPools.map((pool) => {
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
                        <b className="min-w-[52px] text-center text-[30px] tabular-nums">
                          {amount}
                        </b>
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
            })}
            {sheet.usable.map((ability) => {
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
                          onChange={(by) =>
                            quiet((current) => adjustUses(current, sheet, ability.key, by))
                          }
                        />
                      </div>
                    </Inline>
                  ) : null}
                </DetailRow>
              )
            })}
            {freeSpells.slice(1).map((spell) => (
              <SpellRow
                key={spell.key}
                id={`limited:${spell.key}`}
                spell={spell}
                open={open}
                onOpen={onOpen}
                options={castOptions(state, sheet, spell.key)}
                concentratingOn={concentratingOn}
                onCast={(kind, level) =>
                  act((current) => cast(current, sheet, spell.key, kind, level))
                }
              />
            ))}
            {sheet.automatic.map((ability) => {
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
                      onChange={(by) =>
                        quiet((current) => adjustUses(current, sheet, ability.key, by))
                      }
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
            })}
          </RowList>
          <Hint>Your other spells are under Spells, below.</Hint>
        </SheetSection>
      </div>

      <div className={COLUMN}>
        <SheetSection title="Attacks">
          <RowList>
            {sheet.attacks.map((attack) => {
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
            })}
          </RowList>
        </SheetSection>

        <SheetSection title="Always on">
          <RowList>
            {sheet.passives.map((ability) => {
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
            })}
          </RowList>
        </SheetSection>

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
      </div>
    </>
  )
}

function backText(shortRest: 'all' | 'one' | 'none') {
  if (shortRest === 'all') return 'Back after a short rest.'
  if (shortRest === 'one') return 'Back after a long rest; 1 comes back on a short rest.'
  return 'Back after a long rest.'
}
