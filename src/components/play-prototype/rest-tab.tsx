import { BedDouble, CircleHelp, CloudOff, Coffee, Dices } from 'lucide-react'
import { useState } from 'react'

import {
  addEffect,
  adjustHitDice,
  changeExhaustion,
  endDmEffects,
  hitDiceLeft,
  hitDieHealing,
  longRest,
  shortRest,
  shortRestReturns,
  spendHitDie,
} from '#/lib/play-prototype'
import { SAMPLE_DM_EFFECTS } from '#/lib/play-prototype-samples'
import { signed } from '#/lib/stat-block'

import { Pips, PlayButton } from './controls'
import { Hint, Inline, SheetSection } from './layout'
import { PreparedChooser } from './prepared-chooser'
import { COLUMN, type TabProps } from './tab-props'
import { Term, TermNote } from './terms'
import { TONE_TEXT } from './tones'

/** The player's own settings, and the prototype's switches that stand in for the real thing. */
export type RestSettings = {
  help: boolean
  onHelp: (help: boolean) => void
  /** Prototype-only: pretend the phone lost its connection. */
  offline: boolean
  onOffline: (offline: boolean) => void
}

/**
 * The Rest tab: a short rest (spend hit dice of each size by typing what the die showed, then
 * finish), a long rest, choosing prepared spells, and your settings.
 */
export function RestTab({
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
  onReset,
  settings,
}: TabProps & {
  /** The prepared-spells checklist is open, and whether a long rest opened it. */
  choosing: boolean
  afterRest: boolean
  onChoosing: (choosing: boolean) => void
  /** The long rest is done: the sheet moves on to choosing prepared spells. */
  onLongRest: () => void
  onReset: () => void
  settings: RestSettings
}) {
  const [rolled, setRolled] = useState<Record<number, string>>({})
  const returns = shortRestReturns(state, sheet)
  const backOnLongRest = [
    `All hit points (${state.hp} → ${sheet.maxHp})`,
    'all spell slots',
    ...sheet.healingPools.map((pool) => pool.name),
    ...Object.values(sheet.limited).map((limited) => limited.name),
    'all hit dice',
    ...(state.exhaustion ? ['and one level of exhaustion comes off'] : []),
  ]

  const prepared = (
    <PreparedChooser
      sheet={sheet}
      state={state}
      quiet={quiet}
      choosing={choosing}
      afterRest={afterRest}
      onChoosing={onChoosing}
    />
  )

  return (
    <>
      <div className={COLUMN}>
        {afterRest ? prepared : null}
        <SheetSection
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
              <h3 className="text-[15px] font-extrabold">2. Finish</h3>
              <p className="text-sm">
                {returns.length
                  ? `Gives back ${returns
                      .map(
                        ({ limited, back }) =>
                          `${back} use${back === 1 ? '' : 's'} of ${limited.name}`,
                      )
                      .join(' and ')}.`
                  : 'Nothing of yours is waiting for a short rest.'}{' '}
                Spell slots{sheet.healingPools.map((pool) => ` and ${pool.name}`)} wait for a long
                rest.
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
                Your temp HP and concentration end. Conditions stay until they’re over. Next you
                choose your prepared spells.
              </Hint>
              <PlayButton
                block
                variant="primary"
                disabled={state.dead}
                onClick={() => {
                  act((current) => longRest(current, sheet), { fires: 'longRest' })
                  onLongRest()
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

      <div className={COLUMN}>
        <SheetSection title="Your settings">
          <button
            type="button"
            role="switch"
            aria-checked={settings.help}
            onClick={() => settings.onHelp(!settings.help)}
            className="bg-card flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-2xl border px-3 py-1.5 text-left"
          >
            <CircleHelp aria-hidden className="size-5 shrink-0" />
            <span className="min-w-0 flex-1">
              <b className="block leading-tight">Help and explanations</b>
              <small className="text-muted-foreground block text-[13px]">
                {settings.help
                  ? 'On: hints, tappable rule words and the why behind a warning.'
                  : 'Off: numbers and buttons only.'}
              </small>
            </span>
            <Switch on={settings.help} />
          </button>
        </SheetSection>

        <SheetSection title="Prototype tools">
          <Hint>
            In the real app your DM does these from their side. Here you can fake it to see what
            happens.
          </Hint>
          <div className="grid grid-cols-2 gap-2">
            {SAMPLE_DM_EFFECTS.map(({ button, ...effect }) => (
              <PlayButton
                key={button}
                size="sm"
                onClick={() =>
                  act((current) => ({
                    state: addEffect(current, effect),
                    said: `(Prototype) The DM put ${effect.name} on you.`,
                  }))
                }
              >
                {button}
              </PlayButton>
            ))}
            <PlayButton size="sm" onClick={() => act((current) => changeExhaustion(current, 1))}>
              DM exhausts you
            </PlayButton>
            <PlayButton
              size="sm"
              disabled={!state.effects.some((effect) => effect.by === 'dm')}
              onClick={() => act(endDmEffects)}
            >
              DM ends their effects
            </PlayButton>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.offline}
            onClick={() => settings.onOffline(!settings.offline)}
            className="bg-card flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-2xl border px-3 py-1.5 text-left"
          >
            <CloudOff aria-hidden className="size-5 shrink-0" />
            <span className="min-w-0 flex-1">
              <b className="block leading-tight">Pretend offline</b>
              <small className="text-muted-foreground block text-[13px]">
                Changes you make count as not saved yet, at the top of the sheet, until you switch
                this off.
              </small>
            </span>
            <Switch on={settings.offline} />
          </button>
          <p className="text-[13px]">
            <button
              type="button"
              onClick={onReset}
              className="cursor-pointer border-b-[1.5px] border-dotted border-current"
            >
              Reset prototype
            </button>{' '}
            <span className="text-muted-foreground">puts everything back to the start.</span>
          </p>
        </SheetSection>
      </div>
    </>
  )
}

function Switch({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex h-7 w-12 shrink-0 items-center rounded-full border-2 px-0.5 ${
        on ? 'border-primary bg-primary justify-end' : 'border-input justify-start'
      }`}
    >
      <i className={`block size-5 rounded-full ${on ? 'bg-primary-foreground' : 'bg-input'}`} />
    </span>
  )
}
