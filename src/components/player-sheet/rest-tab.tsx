import { BedDouble, Coffee, Dices } from 'lucide-react'
import { memo, useState } from 'react'

import {
  adjustHitDice,
  hitDiceLeft,
  hitDieHealing,
  longRest,
  recoverSlots,
  shortRest,
  shortRestReturns,
  slotPickText,
  slotRecoveries,
  spendHitDie,
  usesLeft,
} from '#/lib/player-sheet'
import { signed } from '#/lib/stat-block'

import { Pips, PlayButton } from './controls'
import { Hint, Inline, SheetSection } from './layout'
import { PreparedChooser } from './prepared-chooser'
import { SuggestionsLink } from './suggestions-link'
import { COLUMN, type TabProps } from './tab-props'
import { Term, TermNote } from './terms'
import { TONE_TEXT } from './tones'

/**
 * The Rest tab: a short rest (spend hit dice of each size by typing what the die showed, then
 * finish), a long rest, and choosing prepared spells.
 */
export const RestTab = memo(function RestTab({
  sheet,
  state,
  open,
  onOpen,
  act,
  quiet,
  choosing,
  afterRest,
  onChoosing,
  onLongRest,
  suggestions,
  onSuggestions,
}: TabProps & {
  /** The prepared-spells checklist is open, and whether a long rest opened it. */
  choosing: boolean
  afterRest: boolean
  onChoosing: (choosing: boolean) => void
  /** The long rest is done, and a class of theirs may now change its prepared spells. */
  onLongRest: () => void
  /** The suggestions for this character: how many there are, and how many are unanswered. */
  suggestions: { total: number; open: number }
  onSuggestions: () => void
}) {
  const [rolled, setRolled] = useState<Record<number, string>>({})
  const returns = shortRestReturns(state, sheet)
  const backOnShortRest = [
    ...returns.map(({ limited, back }) => `${back} use${back === 1 ? '' : 's'} of ${limited.name}`),
    ...(state.spentPact
      ? [`${state.spentPact} Pact Magic slot${state.spentPact === 1 ? '' : 's'}`]
      : []),
  ]
  const waitForLongRest = [
    ...(sheet.slots.length ? ['Spell slots'] : []),
    ...sheet.healingPools.map((pool) => pool.name),
  ]
  const backOnLongRest = [
    `All hit points (${state.hp} → ${sheet.maxHp})`,
    'all spell slots',
    ...sheet.healingPools.map((pool) => pool.name),
    ...Object.values(sheet.limited).map((limited) => limited.name),
    'all hit dice',
    ...(sheet.inspiredByRest && !state.inspiration ? ['Heroic Inspiration'] : []),
    ...(state.exhaustion ? ['and one level of exhaustion comes off'] : []),
  ]

  const choosesAfter = sheet.preparing.some(({ change }) => change.when === 'long rest')
  const prepared = sheet.known.length ? (
    <PreparedChooser
      sheet={sheet}
      state={state}
      quiet={quiet}
      choosing={choosing}
      afterRest={afterRest}
      onChoosing={onChoosing}
    />
  ) : null

  return (
    <>
      <div className={COLUMN}>
        {afterRest ? prepared : null}
        <SuggestionsLink name={sheet.name} {...suggestions} onOpen={onSuggestions} />
        <SheetSection
          lead
          title={
            <>
              <BedDouble aria-hidden /> Rest
            </>
          }
        >
          <PlayButton
            block
            aria-expanded={open === 'rest:short'}
            onClick={() => onOpen('rest:short')}
          >
            <Coffee aria-hidden /> Short rest
          </PlayButton>
          {open === 'rest:short' ? (
            <Inline boxed>
              <h3 className="text-[15px] font-extrabold">
                1. Spend{' '}
                <Term at="short" term="hitdie">
                  hit dice
                </Term>{' '}
                if you want to heal
              </h3>
              <TermNote at="short" />
              <p className="text-sm">
                You’re at{' '}
                <b className="tabular-nums">
                  {state.hp} / {sheet.maxHp}
                </b>{' '}
                HP. Roll the die and type what it showed: the sheet adds your Constitution (
                {signed(sheet.conModifier)}).
              </p>
              {sheet.hitDice.map(({ die, count }) => {
                const left = hitDiceLeft(state, sheet, die)
                const typed = Number(rolled[die] ?? '')
                const valid = typed >= 1 && typed <= die
                return (
                  <div key={die} className="bg-card grid gap-1.5 rounded-xl border p-2">
                    <div className="flex items-center gap-2">
                      <Dices aria-hidden className={`size-5 shrink-0 ${TONE_TEXT.heal}`} />
                      <span className="min-w-0 flex-1">
                        <b>d{die}</b>{' '}
                        <span className="text-muted-foreground text-[13px] tabular-nums">
                          {left} of {count} left
                        </span>
                      </span>
                      <Pips
                        tone="heal"
                        max={count}
                        left={left}
                        label={`d${die} hit die`}
                        onChange={(by) =>
                          quiet((current) => adjustHitDice(current, sheet, die, by))
                        }
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        className="border-input bg-background focus:outline-primary h-11 w-full min-w-0 flex-1 rounded-xl border-2 px-3 text-[17px] font-semibold tabular-nums focus:outline-2 focus:outline-offset-1"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        placeholder={`The d${die} showed`}
                        aria-label={`What the d${die} showed`}
                        value={rolled[die] ?? ''}
                        onChange={(event) =>
                          setRolled({ ...rolled, [die]: event.target.value.replace(/\D/g, '') })
                        }
                      />
                      <PlayButton
                        size="sm"
                        tone="heal"
                        disabled={!valid || left <= 0 || state.dead || state.hp >= sheet.maxHp}
                        onClick={() => {
                          act((current) => spendHitDie(current, sheet, die, typed), {
                            keepOpen: true,
                          })
                          setRolled({ ...rolled, [die]: '' })
                        }}
                      >
                        {valid
                          ? `Heal ${typed} ${signed(sheet.conModifier)} = ${hitDieHealing(sheet, typed)}`
                          : `Spend a d${die}`}
                      </PlayButton>
                    </div>
                  </div>
                )
              })}
              {state.hp >= sheet.maxHp ? <Hint>You’re at full hit points.</Hint> : null}
              {sheet.slotRecovery ? <SlotRecovery sheet={sheet} state={state} act={act} /> : null}
              <h3 className="text-[15px] font-extrabold">{sheet.slotRecovery ? 3 : 2}. Finish</h3>
              <p className="text-sm">
                {backOnShortRest.length
                  ? `Gives back ${backOnShortRest.join(' and ')}.`
                  : 'Nothing of yours is waiting for a short rest.'}{' '}
                {waitForLongRest.length
                  ? `${waitForLongRest.join(' and ')} come back on a long rest.`
                  : null}
              </p>
              <PlayButton
                block
                variant="primary"
                onClick={() => act((current) => shortRest(current, sheet), { fires: 'shortRest' })}
              >
                Finish short rest
              </PlayButton>
            </Inline>
          ) : null}
          <PlayButton
            block
            aria-expanded={open === 'rest:long'}
            onClick={() => onOpen('rest:long')}
          >
            <BedDouble aria-hidden /> Long rest
          </PlayButton>
          {open === 'rest:long' ? (
            <Inline boxed>
              <h3 className="text-[15px] font-extrabold">A long rest gives you back</h3>
              <p>{backOnLongRest.join(', ')}.</p>
              <Hint>
                Your temp HP and concentration end. Conditions stay until they’re over.
                {choosesAfter ? ' Next you check your prepared spells.' : ''}
              </Hint>
              <PlayButton
                block
                variant="primary"
                disabled={state.dead}
                onClick={() => {
                  act((current) => longRest(current, sheet), { fires: 'longRest' })
                  if (choosesAfter) onLongRest()
                }}
              >
                Finish long rest
              </PlayButton>
            </Inline>
          ) : null}
          <Hint>
            <Term at="rests" term="short">
              Short rest
            </Term>
            : about an hour.{' '}
            <Term at="rests" term="long">
              Long rest
            </Term>
            : a night’s sleep.
          </Hint>
          <TermNote at="rests" />
        </SheetSection>
        {afterRest ? null : prepared}
      </div>
    </>
  )
})

/** The step of a short rest that gives spell slots back, such as Arcane Recovery. */
function SlotRecovery({ sheet, state, act }: Pick<TabProps, 'sheet' | 'state' | 'act'>) {
  const { key } = sheet.slotRecovery!
  const picks = slotRecoveries(state, sheet)
  return (
    <>
      <h3 className="text-[15px] font-extrabold">2. {sheet.limited[key]!.name}, if you want</h3>
      {picks.length ? (
        <div className="grid gap-1.5">
          {picks.map((pick) => (
            <PlayButton
              key={slotPickText(pick)}
              block
              size="sm"
              onClick={() =>
                act((current) => recoverSlots(current, sheet, pick), { keepOpen: true })
              }
            >
              Get {slotPickText(pick)} back
            </PlayButton>
          ))}
          <Hint>Once between long rests.</Hint>
        </div>
      ) : (
        <Hint>
          {usesLeft(state, sheet, key) > 0
            ? 'You have no spent slot it can give back.'
            : 'Used. It comes back on a long rest.'}
        </Hint>
      )}
    </>
  )
}
