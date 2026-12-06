import { Ban, Sparkle, Undo2 } from 'lucide-react'
import type { ReactNode } from 'react'

import { AbilityTextView } from '#/components/dm/encounter/ability-text'
import { RuleTerm } from '#/components/rule-term'
import {
  addCondition,
  adjustPact,
  adjustSlot,
  adjustUses,
  changeExhaustion,
  endEffect,
  newEffectId,
  pactLeft,
  regain,
  slotsLeft,
  usesLeft,
  type PlayEffect,
} from '#/lib/player-sheet'
import {
  actionsByCost,
  availability,
  backText,
  sheetActions,
  type TurnCost,
} from '#/lib/player-sheet-actions'
import type { CatalogueEntry } from '#/lib/player-sheet-catalogue'
import { standingLines } from '#/lib/player-sheet-reminders'
import { cantAct, speedNow } from '#/lib/player-sheet-rolls'
import { ruleRef, type RuleKey } from '#/lib/rules'
import { cn } from '#/lib/utils'

import { ActionList } from './action-list'
import { ActionRow, CostMarker } from './action-row'
import { Pips, PlayButton } from './controls'
import { EffectsSection } from './effects-section'
import { Hint, Inline, RowList, SheetSection } from './layout'
import { NumbersStrip } from './numbers-strip'
import { SavesGrid } from './saves-grid'
import { COLUMN, type TabProps } from './tab-props'
import { Term, TermNote } from './terms'
import { TONE_TEXT } from './tones'

/** What anyone can do on their turn, in the order the rules list them. */
const BASIC_ACTIONS: readonly RuleKey[] = [
  'dash',
  'disengage',
  'dodge',
  'help',
  'hide',
  'ready',
  'search',
  'study',
  'influence',
  'utilize',
  'grapple',
  'shove',
  'opportunity_attack',
]

/**
 * The Combat panel answers "what can I do right now?": everything you can do as three lists
 * (damage first and on screen without scrolling, then healing and utility), each row showing what
 * it costs on your turn and dimmed with the reason when it can't be done at this moment, beside
 * what is on you and your slots. Whose turn it is stays with the table.
 */
export function CombatTab({
  catalogue,
  conditions,
  describeEffect,
  companion,
  ...tab
}: TabProps & {
  /** Every item a bag can hold, for the potions in it; undefined while the list loads. */
  catalogue: readonly CatalogueEntry[] | undefined
  /** The conditions a player can mark on themselves. */
  conditions: readonly { key: string; name: string }[]
  /** What an effect does, from wherever it came from. */
  describeEffect: (effect: PlayEffect) => ReactNode
  /** The companion's part of the sheet, when the character has one. */
  companion: ReactNode
}) {
  const { sheet, state, open, onOpen, act, quiet } = tab
  const blocked = state.dead ? 'You died.' : cantAct(state)
  const speed = speedNow(sheet.speed, state)
  const lists = actionsByCost(sheetActions(sheet, state, catalogue)).map((list) => ({
    ...list,
    ready: list.actions.filter((action) => availability(action, sheet, state).can).length,
  }))
  const costList = (cost: TurnCost) => lists.find((list) => list.cost === cost)!
  const always = [...sheet.automatic, ...sheet.traits]

  /** One turn cost's list. Only the action list shows when it is empty. */
  const costSection = (cost: TurnCost) => {
    const list = costList(cost)
    if (!list.actions.length && cost !== 'action') return null
    return (
      <SheetSection
        key={cost}
        className="text-foreground text-[13px] font-extrabold [&_svg]:size-5"
        title={
          <>
            <CostMarker cost={cost} />
            <span className="whitespace-nowrap">{list.label}</span>
            <span className="text-muted-foreground min-w-0 truncate text-xs font-normal tracking-normal normal-case">
              {list.hint}
            </span>
          </>
        }
        count={
          list.actions.length ? (
            <span className="whitespace-nowrap">{list.ready} ready</span>
          ) : undefined
        }
      >
        <div
          className={cn(
            cost === 'bonus' && '[&>ul]:border-2 [&>ul]:border-dashed',
            cost === 'longer' && 'opacity-60',
          )}
        >
          <ActionList
            actions={list.actions}
            place="combat"
            where="fight"
            tab={tab}
            empty="Nothing of yours takes your action. Anyone can still Dash, Dodge, Help or Hide."
          />
        </div>
      </SheetSection>
    )
  }

  return (
    <>
      <NumbersStrip sheet={sheet} state={state} act={act} />
      {blocked ? (
        <p
          aria-live="polite"
          className="flex items-center gap-2 rounded-2xl border-2 border-red-400/55 bg-red-400/10 px-3 py-2 font-semibold md:col-span-2"
        >
          <Ban aria-hidden className={cn('size-5 shrink-0', TONE_TEXT.hurt)} />
          {blocked}
        </p>
      ) : null}
      {/* Your action and your bonus action come first at every width: on a phone before what is
          on you, and from tablet width side by side across both columns. */}
      <div className="grid min-w-0 grid-cols-1 gap-[18px] md:col-span-2 md:grid-cols-2 md:items-start">
        {costSection('action')}
        {costSection('bonus')}
      </div>
      <div className={COLUMN}>
        <EffectsSection
          effects={state.effects}
          exhaustion={state.exhaustion}
          lasting={sheet.lasting}
          conditions={conditions}
          open={open}
          onOpen={onOpen}
          describeEffect={describeEffect}
          standing={(effect) => standingLines(effect, sheet, state)}
          onEnd={(effect) =>
            act((current) => endEffect(current, effect.id), {
              fires: 'ended',
              context: { effect },
            })
          }
          onAdd={(condition) => {
            const id = newEffectId()
            act((current) => addCondition(current, id, condition.key, condition.name))
          }}
          onExhaustion={(by) => act((current) => changeExhaustion(current, by), { keepOpen: true })}
        />
        {sheet.slots.length || sheet.pact ? (
          <SheetSection
            title={
              <>
                <Sparkle aria-hidden />
                <Term at="slots" term="slot">
                  Spell slots
                </Term>
              </>
            }
          >
            <TermNote at="slots" />
            <ul className="bg-card divide-border m-0 list-none divide-y rounded-2xl border p-0">
              {sheet.pact ? (
                <li className="flex min-h-11 items-center gap-1 pr-1.5 pl-3">
                  <b className="min-w-0 flex-1 text-[15px] leading-tight">
                    Pact Magic, level {sheet.pact.level}{' '}
                    <span className="text-muted-foreground text-[13px] font-semibold tabular-nums">
                      {pactLeft(state, sheet)} of {sheet.pact.count}
                    </span>
                  </b>
                  <Pips
                    max={sheet.pact.count}
                    left={pactLeft(state, sheet)}
                    label="Pact Magic slot"
                    onChange={(by) => quiet((current) => adjustPact(current, sheet, by))}
                  />
                  <PlayButton
                    size="sm"
                    variant="plain"
                    aria-label="One Pact Magic slot back"
                    disabled={state.spentPact <= 0}
                    onClick={() => act((current) => regain(current, sheet, { pact: true }))}
                  >
                    <Undo2 aria-hidden /> +1
                  </PlayButton>
                </li>
              ) : null}
              {sheet.slots.map((max, index) => {
                const level = index + 1
                const left = slotsLeft(state, sheet, level)
                return (
                  // oxlint-disable-next-line react/no-array-index-key -- slot levels are positional
                  <li key={index} className="flex min-h-11 items-center gap-1 pr-1.5 pl-3">
                    <b className="min-w-0 flex-1 text-[15px] leading-tight">
                      Level {level}{' '}
                      <span className="text-muted-foreground text-[13px] font-semibold tabular-nums">
                        {left} of {max}
                      </span>
                    </b>
                    <Pips
                      max={max}
                      left={left}
                      label={`Level ${level} slot`}
                      onChange={(by) => quiet((current) => adjustSlot(current, sheet, level, by))}
                    />
                    <PlayButton
                      size="sm"
                      variant="plain"
                      aria-label={`One level ${level} slot back`}
                      disabled={left >= max}
                      onClick={() => act((current) => regain(current, sheet, { slot: level }))}
                    >
                      <Undo2 aria-hidden /> +1
                    </PlayButton>
                  </li>
                )
              })}
            </ul>
            <Hint>
              {sheet.pact ? 'Pact Magic slots come back after a short rest. ' : ''}
              Casting spends a slot for you. “+1” gives one back: for a feature that returns a slot,
              or a mis-tap.
            </Hint>
          </SheetSection>
        ) : null}
      </div>

      <div className={COLUMN}>
        {costSection('reaction')}
        {costSection('longer')}
        <SheetSection title="Saving throws">
          <SavesGrid saves={sheet.saves} on={state} />
        </SheetSection>
        {always.length ? (
          <SheetSection title="Always on, or by itself">
            <RowList>
              {always.map((ability) => {
                const id = `always:${ability.key}`
                const limited = sheet.limited[ability.key]
                const left = limited ? usesLeft(state, sheet, ability.key) : undefined
                return (
                  <ActionRow
                    key={ability.key}
                    name={ability.name}
                    icon={ability.icon}
                    group={ability.group}
                    summary={limited ? `${left} of ${limited.max}` : undefined}
                    dimmed={left === 0 ? 'Used up' : undefined}
                    open={open === id}
                    onToggle={() => onOpen(id)}
                  >
                    <Inline>
                      <p>
                        <AbilityTextView text={ability.text} block={sheet.block} />
                      </p>
                      {sheet.dropToOne === ability.key ? (
                        <p className="text-sm">
                          When it happens, a button for it shows with your death saves.
                        </p>
                      ) : null}
                      {limited ? (
                        <div className="flex items-center gap-2">
                          <Hint className="flex-1">{backText(limited.shortRest)}</Hint>
                          <Pips
                            max={limited.max}
                            left={left ?? 0}
                            label={ability.name}
                            onChange={(by) =>
                              quiet((current) => adjustUses(current, sheet, ability.key, by))
                            }
                          />
                        </div>
                      ) : null}
                    </Inline>
                  </ActionRow>
                )
              })}
            </RowList>
          </SheetSection>
        ) : null}
        {companion}
        <SheetSection title="Anyone can">
          <p
            className={cn(
              'flex flex-wrap gap-x-3 gap-y-1.5 text-[15px] font-semibold',
              blocked && 'opacity-45',
            )}
          >
            {BASIC_ACTIONS.map((key) => (
              <RuleTerm key={key} rule={ruleRef(key)} />
            ))}
          </p>
          {speed.feet === 0 ? (
            <p className={cn('text-[13px] font-semibold', TONE_TEXT.cond)}>
              Your Speed is 0: Dash and Disengage get you nowhere right now.
            </p>
          ) : null}
          <Hint>
            Tap one to read what it does. Each is an action unless it says otherwise; Opportunity
            Attack is a reaction.
          </Hint>
        </SheetSection>
      </div>
    </>
  )
}
