import { Minus, Plus, Undo2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { AreaDiagram } from '#/components/area-diagram'
import { ContentRenderer } from '#/components/content-renderer'
import { AbilitySteps } from '#/components/dm/encounter/ability-steps'
import { AbilityTextView } from '#/components/dm/encounter/ability-text'
import {
  adjustUses,
  cast,
  castOptions,
  CURE_POISON_COST,
  curePoison,
  isPoisoned,
  poolLeft,
  regain,
  spendPool,
  newEffectId,
  spendUse,
  useItem,
  usesLeft,
  type CastOption,
} from '#/lib/player-sheet'
import {
  backText,
  oneSlotNote,
  TURN_COSTS,
  type Availability,
  type SheetAction,
} from '#/lib/player-sheet-actions'
import type { Sheet, SheetAbility, SheetSpell } from '#/lib/player-sheet-build'
import { remindersFor } from '#/lib/player-sheet-reminders'
import { bonusNow } from '#/lib/player-sheet-rolls'
import { signed } from '#/lib/stat-block'
import { cn } from '#/lib/utils'

import { CastButtons } from './cast-buttons'
import { Pips, PlayButton, RoundButton } from './controls'
import { GROUP_LOOK } from './groups'
import { Hint, Inline } from './layout'
import { RollNotes } from './roll-notes'
import type { TabProps } from './tab-props'
import { Term, TermNote } from './terms'
import { TONE_TEXT } from './tones'

type ActionOf<Kind extends SheetAction['kind']> = SheetAction & { kind: Kind }
type Tab = Pick<TabProps, 'sheet' | 'state' | 'act' | 'quiet'>

/**
 * What opens under a row of the Combat or RolePlay panel: what the thing does, what is on you
 * that changes it, and the buttons that do it.
 */
export function ActionDetail({
  action,
  availability,
  tab,
  footer,
}: {
  action: SheetAction
  availability: Availability
  tab: Tab
  /** What the list itself lets you do with the row. */
  footer?: ReactNode
}) {
  return (
    <Inline>
      {availability.can ? null : (
        <p className="bg-muted rounded-[10px] border px-2.5 py-1.5 text-sm font-semibold">
          {availability.why}
        </p>
      )}
      <Hint>
        {TURN_COSTS[action.cost].label}: {TURN_COSTS[action.cost].hint.toLowerCase()}.
      </Hint>
      {action.kind === 'attack' ? (
        <AttackDetail action={action} availability={availability} tab={tab} />
      ) : action.kind === 'spell' ? (
        <SpellDetail spell={action.spell} at={action.id} tab={tab} outSaid={!availability.can} />
      ) : action.kind === 'use' ? (
        <UseDetail action={action} tab={tab} />
      ) : action.kind === 'pool' ? (
        <PoolDetail action={action} tab={tab} />
      ) : action.kind === 'item' ? (
        <ItemDetail action={action} tab={tab} />
      ) : (
        <AbilityText ability={action.ability} sheet={tab.sheet} />
      )}
      {footer}
    </Inline>
  )
}

/**
 * What an ability does: for one that makes its targets save, the steps from who it catches to
 * what a failure does, with your DC worked in; otherwise its own words.
 */
function AbilityText({ ability, sheet }: { ability: SheetAbility; sheet: Sheet }) {
  if (ability.steps?.length)
    return (
      <>
        <AbilitySteps steps={ability.steps} block={sheet.block} />
        {ability.area ? <AreaDiagram shape={ability.area.shape} area={ability.area} /> : null}
      </>
    )
  return ability.text.length ? (
    <p>
      <AbilityTextView text={ability.text} block={sheet.block} />
    </p>
  ) : null
}

/** Your own numbers for a spell: what you add to its attack roll, or the DC its targets save against. */
function spellNumbers({ yours, ...spell }: SheetSpell): string | undefined {
  if (!yours) return undefined
  const parts = [
    ...(spell.spellAttack ? [`roll a d20 ${signed(yours.attack)} to hit`] : []),
    ...(spell.save ? [`targets make a ${spell.save} save against your DC ${yours.saveDc}`] : []),
  ]
  return parts.length ? `For you: ${parts.join('; ')}.` : undefined
}

/** The attack's numbers with what is on you worked in, and what a hit lets you add. */
function AttackDetail({
  action,
  availability,
  tab,
}: {
  action: ActionOf<'attack'>
  availability: Availability
  tab: Tab
}) {
  const [hit, setHit] = useState(false)
  const { sheet, state, act } = tab
  const notes = availability.can ? availability.notes : []
  const extras = remindersFor('hit', sheet, state, { attack: action.attack })
  return (
    <>
      {action.lead ? <p>{action.lead}</p> : null}
      <p>
        Roll a d20 and add{' '}
        <b className="tabular-nums">{signed(bonusNow(action.attack.bonus, notes))}</b>. On a hit:{' '}
        <b className="tabular-nums">{action.attack.damage}</b>.
      </p>
      <RollNotes notes={notes} />
      {/* What a hit adds shows with the hit. */}
      {action.attack.addsTo ? null : <AbilityText ability={action.attack} sheet={sheet} />}
      {extras.length ? (
        <>
          <div>
            <PlayButton size="sm" tone="hurt" aria-expanded={hit} onClick={() => setHit(!hit)}>
              {hit ? 'Close' : 'I hit: what can I add?'}
            </PlayButton>
          </div>
          {hit ? (
            <ul className="grid gap-2">
              {extras.map((extra) => {
                const spell = extra.spell ? sheet.sheetSpells[extra.spell] : undefined
                return (
                  <li key={extra.id} className="bg-card grid gap-1.5 rounded-xl border p-2.5">
                    <p className="text-sm">
                      <b>{extra.from}.</b> {extra.text}
                    </p>
                    {spell ? (
                      <CastButtons
                        at={`${action.id}:${spell.key}`}
                        spell={spell}
                        options={castOptions(state, sheet, spell.key)}
                        onCast={(kind, level) =>
                          act((current) => cast(current, sheet, spell.key, kind, level), {
                            keepOpen: true,
                            note: oneSlotNote(spell, kind),
                            fires: 'cast',
                            context: { spell: spell.key, level },
                          })
                        }
                      />
                    ) : null}
                  </li>
                )
              })}
            </ul>
          ) : null}
        </>
      ) : null}
    </>
  )
}

/** How many paragraphs of a spell show before "Show the whole spell". */
const SPELL_LEAD = 2

/** The ways to cast a spell, then the library's text with the numbers of the level picked. */
export function SpellDetail({
  spell,
  at,
  tab,
  outSaid,
}: {
  spell: SheetSpell
  at: string
  tab: Tab
  /** The row already says why it can't be cast right now. */
  outSaid?: boolean
}) {
  const [whole, setWhole] = useState(false)
  const { sheet, state, act } = tab
  const held = state.concentration ? sheet.sheetSpells[state.concentration.spell] : undefined
  const numbers = spellNumbers(spell)
  return (
    <CastButtons
      at={at}
      spell={spell}
      options={castOptions(state, sheet, spell.key)}
      concentratingOn={held && held.key !== spell.key ? held.name : undefined}
      outSaid={outSaid}
      onCast={(kind: CastOption['kind'], level, onYou) => {
        const effect = onYou ? { id: newEffectId(), duration: spell.entry.duration } : undefined
        act((current) => cast(current, sheet, spell.key, kind, level, effect), {
          note: oneSlotNote(spell, kind),
          fires: 'cast',
          context: { spell: spell.key, level },
        })
      }}
    >
      {(chosen) => {
        const level = chosen?.level ?? spell.level
        const text = spell.atLevel?.[level]?.text ?? spell.entry.text
        const does = spell.atLevel?.[level]?.does
        const facts = [
          level > spell.level ? `Level ${spell.level}, cast at ${level}` : `Level ${spell.level}`,
          spell.entry.castingTime,
          `Range: ${spell.entry.range}`,
          does?.startsWith('Lasts ') ? does : `Lasts: ${spell.entry.duration}`,
        ]
        return (
          <>
            <ContentRenderer
              content={whole ? text : text.slice(0, SPELL_LEAD)}
              className="text-[15px]"
            />
            {numbers ? <p className="text-[15px] font-semibold">{numbers}</p> : null}
            {spell.area ? <AreaDiagram shape={spell.area.shape} area={spell.area} /> : null}
            {text.length > SPELL_LEAD ? (
              <div>
                <button
                  type="button"
                  aria-expanded={whole}
                  onClick={() => setWhole(!whole)}
                  className="cursor-pointer text-sm font-bold underline underline-offset-2"
                >
                  {whole ? 'Show less' : 'Show the whole spell'}
                </button>
              </div>
            ) : null}
            <div className="flex flex-wrap gap-1.5">
              {facts.map((fact) => (
                <span
                  key={fact}
                  className="bg-muted text-muted-foreground rounded-full border px-2 py-[3px] text-xs font-semibold"
                >
                  {fact}
                </span>
              ))}
              {spell.concentration ? (
                <span
                  className={cn(
                    'bg-muted rounded-full border border-purple-400/50 px-2 py-[3px] text-xs font-semibold',
                    TONE_TEXT.conc,
                  )}
                >
                  Concentration
                </span>
              ) : null}
            </div>
          </>
        )
      }}
    </CastButtons>
  )
}

/** A limited ability: use it, see the dots, and get one back. */
function UseDetail({ action, tab }: { action: ActionOf<'use'>; tab: Tab }) {
  const { sheet, state, act, quiet } = tab
  const ability = action.ability
  const limited = sheet.limited[ability.spends]!
  const left = usesLeft(state, sheet, ability.spends)
  const { Icon, tone } = GROUP_LOOK[action.group]
  return (
    <>
      <AbilityText ability={ability} sheet={sheet} />
      <div className="flex flex-wrap items-center gap-2">
        <PlayButton
          size="sm"
          tone={tone}
          disabled={left <= 0}
          onClick={() =>
            act((current) =>
              spendUse(
                current,
                sheet,
                ability.spends,
                ability.name,
                ability.lingers
                  ? {
                      id: newEffectId(),
                      duration: ability.lingers,
                      about: { kind: 'ability', key: ability.key },
                    }
                  : undefined,
              ),
            )
          }
        >
          <Icon aria-hidden /> Use
        </PlayButton>
        <Pips
          max={limited.max}
          left={left}
          label={limited.name}
          onChange={(by) => quiet((current) => adjustUses(current, sheet, ability.spends, by))}
        />
        <PlayButton
          size="sm"
          variant="plain"
          disabled={left >= limited.max}
          onClick={() => act((current) => regain(current, sheet, { use: ability.spends }))}
        >
          <Undo2 aria-hidden /> +1 back
        </PlayButton>
      </div>
      <Hint>
        {limited.name === ability.name ? null : `Every ${limited.name} shares these uses. `}
        {backText(limited.shortRest)} “+1 back” is for a feature that returns one, or a mis-tap.
      </Hint>
    </>
  )
}

/** A pool of points: how many to spend, and on whom. */
function PoolDetail({ action, tab }: { action: ActionOf<'pool'>; tab: Tab }) {
  const { sheet, state, act } = tab
  const pool = action.pool
  const left = poolLeft(state, sheet, pool.key)
  const [points, setPoints] = useState(5)
  const amount = Math.max(left > 0 ? 1 : 0, Math.min(points, left))
  const step = (by: number) => setPoints(Math.max(1, Math.min(left, amount + by)))
  const poisoned = state.effects.some(isPoisoned)
  return (
    <>
      <AbilityText ability={pool} sheet={sheet} />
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
          size="sm"
          tone="heal"
          disabled={!amount || state.dead}
          onClick={() => act((current) => spendPool(current, sheet, pool.key, amount, 'self'))}
        >
          Heal yourself {amount}
        </PlayButton>
        <PlayButton
          size="sm"
          tone="heal"
          disabled={!amount}
          onClick={() => act((current) => spendPool(current, sheet, pool.key, amount, 'other'))}
        >
          Heal someone else {amount}
        </PlayButton>
      </div>
      {pool.curesPoison ? (
        <PlayButton
          block
          size="sm"
          disabled={left < CURE_POISON_COST}
          onClick={() => act((current) => curePoison(current, sheet, pool.key))}
        >
          {poisoned
            ? `End your Poisoned (costs ${CURE_POISON_COST})`
            : `End someone’s Poisoned (costs ${CURE_POISON_COST})`}
        </PlayButton>
      ) : null}
      <Hint>
        A{' '}
        <Term at={action.id} term="pool">
          pool
        </Term>{' '}
        of {pool.max} points, {left} left. It refills after a long rest.
      </Hint>
      <TermNote at={action.id} />
    </>
  )
}

/** A potion or the like: drink it yourself and type what you rolled, or hand it over. */
function ItemDetail({ action, tab }: { action: ActionOf<'item'>; tab: Tab }) {
  const [rolled, setRolled] = useState('')
  const { sheet, state, act } = tab
  const { entry, count } = action
  const heals = entry.use?.heals
  const use = (amount?: number) =>
    act((current) => useItem(current, sheet, entry.id, entry.name, amount))
  return (
    <>
      <p className="line-clamp-4">{entry.about}</p>
      {heals ? (
        <>
          <Hint>
            Drink it, roll <b className="text-foreground">{heals}</b> and type the total.
          </Hint>
          <div className="flex items-center gap-2">
            <input
              className="border-input bg-background focus:outline-primary h-11 w-full min-w-0 flex-1 rounded-xl border-2 px-3 text-[17px] font-semibold tabular-nums focus:outline-2 focus:outline-offset-1"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder={`${heals} rolled`}
              aria-label={`Hit points you rolled for ${entry.name}`}
              value={rolled}
              onChange={(event) => setRolled(event.target.value.replace(/\D/g, ''))}
            />
            <PlayButton
              size="sm"
              tone="heal"
              disabled={!(Number(rolled) > 0) || state.dead}
              onClick={() => use(Number(rolled))}
            >
              Drink: heal {rolled || '…'}
            </PlayButton>
          </div>
        </>
      ) : null}
      <PlayButton block size="sm" onClick={() => use()}>
        {heals ? 'Give it to someone else' : 'Use one'}
      </PlayButton>
      <Hint>{count} in your bag. Using one takes it out; count them under Bag.</Hint>
    </>
  )
}
