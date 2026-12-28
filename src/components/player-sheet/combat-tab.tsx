import { Ban, ListChecks } from 'lucide-react'
import { memo, useMemo, useState, type ReactNode } from 'react'

import { AbilityTextView } from '#/components/dm/encounter/ability-text'
import { RuleTerm } from '#/components/rule-term'
import {
  addCondition,
  adjustExhaustion,
  adjustUses,
  endEffect,
  newEffectId,
  usesLeft,
  type PlayEffect,
} from '#/lib/player-sheet'
import {
  actionsByCost,
  availability,
  backText,
  pinnedFirst,
  sheetActions,
  type TurnCost,
} from '#/lib/player-sheet-actions'
import type { SheetAbility } from '#/lib/player-sheet-build'
import type { CatalogueEntry } from '#/lib/player-sheet-catalogue'
import { standingLines } from '#/lib/player-sheet-reminders'
import { cantAct, speedNow } from '#/lib/player-sheet-rolls'
import { ruleRef, type RuleKey } from '#/lib/rules'
import { cn } from '#/lib/utils'

import { ActionList } from './action-list'
import { ActionRow, CostMarker } from './action-row'
import { Pips } from './controls'
import { EffectsSection } from './effects-section'
import { Hint, Inline, PANEL_PART, RowList, SheetSection } from './layout'
import { NumbersStrip } from './numbers-strip'
import { SavesGrid } from './saves-grid'
import { SlotLine } from './slot-line'
import { COLUMN, type TabProps } from './tab-props'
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
]

/**
 * The Combat panel answers "what can I do right now?": everything you can do as three lists
 * (damage first and on screen without scrolling, then healing and utility), each row showing what
 * it costs on your turn and dimmed with the reason when it can't be done at this moment, beside
 * what is on you. The slots you have left stand right above, and can stay in view as you scroll. Whose turn it is stays with the table.
 */
export const CombatTab = memo(function CombatTab({
  catalogue,
  conditions,
  describeEffect,
  companion,
  onPrepare,
  pins,
  onPin,
  stickySlots,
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
  /** Go and choose prepared spells. */
  onPrepare: () => void
  /** What the player pinned, kept on this device. */
  pins: readonly string[]
  onPin: (id: string) => void
  /** The spell slots stay in view under the header while you scroll past them. */
  stickySlots: boolean
}) {
  const { sheet, state, open, onOpen, act, quiet } = tab
  const [showAll, setShowAll] = useState<readonly TurnCost[]>([])
  const blocked = state.dead ? 'You died.' : cantAct(state)
  const speed = speedNow(sheet.speed, state)
  // The same lists until the character or their state changes, so opening a row renders that row.
  const lists = useMemo(
    () =>
      actionsByCost(sheetActions(sheet, state, catalogue)).map((list) => ({
        ...list,
        ready: list.actions.filter((action) => availability(action, sheet, state).can).length,
      })),
    [sheet, state, catalogue],
  )
  const costList = (cost: TurnCost) => lists.find((list) => list.cost === cost)!
  const always: readonly (SheetAbility & { spends?: string })[] = [
    ...sheet.automatic,
    ...sheet.traits,
  ]

  /** One turn cost's list. Only the action list shows when it is empty. */
  const costSection = (cost: TurnCost) => {
    const list = costList(cost)
    const opened = open?.startsWith('combat:') ? open.slice('combat:'.length) : undefined
    const { shown, rest } = pinnedFirst(list.actions, pins, opened)
    const whole = showAll.includes(cost)
    if (!list.actions.length && cost !== 'action') return null
    return (
      <SheetSection
        key={cost}
        // Your action is on the first screen; on a wide one your bonus action stands beside it.
        lead={cost === 'action' || cost === 'bonus'}
        className="text-foreground text-[13px] font-extrabold [&_svg]:size-5"
        title={
          <>
            <CostMarker cost={cost} />
            <span className="whitespace-nowrap">{list.label}</span>
            <span className="text-muted-foreground min-w-0 truncate font-sans text-xs font-normal tracking-normal normal-case">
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
            // A long name is cut short on its row and never widens the page.
            'min-w-0',
            cost === 'bonus' && '[&>ul]:border-2 [&>ul]:border-dashed',
            // What takes longer than a turn is quieter: its icons and names, not its small print.
            cost === 'longer' && '[&_[data-tile]]:opacity-60 [&_li>button>b]:text-muted-foreground',
          )}
        >
          <ActionList
            actions={whole ? [...shown, ...rest] : shown}
            pins={pins}
            onPin={(id) => {
              // The list stays whole while you pick your pins.
              if (!whole) setShowAll([...showAll, cost])
              onPin(id)
            }}
            place="combat"
            where="fight"
            tab={tab}
            empty="Nothing of yours takes your action. Anyone can still Dash, Dodge, Help or Hide."
          />
          {rest.length ? (
            <button
              type="button"
              aria-expanded={whole}
              onClick={() =>
                setShowAll(whole ? showAll.filter((each) => each !== cost) : [...showAll, cost])
              }
              className="text-muted-foreground min-h-11 w-full cursor-pointer text-[13px] font-semibold underline underline-offset-2"
            >
              {whole ? 'Show only my pins' : `Show ${rest.length} more`}
            </button>
          ) : null}
        </div>
      </SheetSection>
    )
  }

  return (
    // One tall block, so the spell slots can stick all the way down it.
    <div className="flex min-w-0 flex-col gap-[18px] md:col-span-2">
      <NumbersStrip sheet={sheet} state={state} act={act} />
      {blocked ? (
        <p
          aria-live="polite"
          className={cn(
            PANEL_PART,
            'flex items-center gap-2 rounded-2xl border-2 border-red-400/55 bg-red-400/10 px-3 py-2 font-semibold md:col-span-2',
          )}
        >
          <Ban aria-hidden className={cn('size-5 shrink-0', TONE_TEXT.hurt)} />
          {blocked}
        </p>
      ) : null}
      <SlotLine sheet={sheet} state={state} act={act} quiet={quiet} sticky={stickySlots} />
      {sheet.known.length ? (
        <button
          type="button"
          onClick={onPrepare}
          className={cn(
            PANEL_PART,
            'text-muted-foreground -my-2.5 flex min-h-9 cursor-pointer items-center gap-1.5 self-end px-1 text-[13px] font-semibold underline underline-offset-2',
          )}
        >
          <ListChecks aria-hidden className="size-4" /> Prepared spells: {state.prepared.length} of{' '}
          {sheet.preparedLimit}
        </button>
      ) : null}
      {/* Your action and your bonus action come first at every width: on a phone before what is
          on you, and from tablet width side by side across both columns. */}
      <div className="grid min-w-0 grid-cols-1 gap-[18px] md:col-span-2 md:grid-cols-2 md:items-start">
        {costSection('action')}
        {costSection('bonus')}
        {costSection('free')}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-[18px] md:grid-cols-2 md:items-start md:gap-x-6">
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
              act((current) => addCondition(current, sheet, id, condition.key, condition.name))
            }}
            onExhaustion={(by) =>
              act((current) => adjustExhaustion(current, by), { keepOpen: true })
            }
          />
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
                  const limited = ability.spends ? sheet.limited[ability.spends] : undefined
                  const left = limited ? usesLeft(state, sheet, limited.key) : undefined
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
                                quiet((current) => adjustUses(current, sheet, limited.key, by))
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
              Tap one to read what it does. Each is an action. Opportunity Attack is in your
              reactions.
            </Hint>
          </SheetSection>
        </div>
      </div>
    </div>
  )
})
