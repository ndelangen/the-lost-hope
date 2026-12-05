import { BedDouble, Coffee, Dices } from 'lucide-react'
import { useState } from 'react'

import {
  addEffect,
  adjustHitDice,
  endDmEffects,
  hitDiceLeft,
  longRest,
  shortRest,
  shortRestReturns,
  spendHitDie,
} from '#/lib/play-prototype'
import { SAMPLE_DM_EFFECTS } from '#/lib/play-prototype-samples'
import { signed } from '#/lib/stat-block'
import { cn } from '#/lib/utils'

import { Pips, PlayButton } from './controls'
import { Hint, Inline, SheetSection } from './layout'
import { COLUMN, type TabProps } from './tab-props'
import { Term, TermNote } from './terms'
import { TONE_TEXT } from './tones'

const KV = 'grid grid-cols-2 gap-x-[18px] gap-y-1 p-3'
const KV_ROW = 'flex justify-between gap-2 text-[15px]'

/**
 * The Rest tab: a short rest (spend hit dice by typing what you rolled, then finish), a long
 * rest, your hit dice, and the numbers you rarely need in a fight.
 */
export function RestTab({
  sheet,
  state,
  open,
  onOpen,
  act,
  quiet,
  onLongRest,
  onReset,
}: TabProps & {
  /** The long rest is done: the sheet moves on to choosing prepared spells. */
  onLongRest: () => void
  onReset: () => void
}) {
  const [rolled, setRolled] = useState('')
  const { count, die } = sheet.hitDice
  const left = hitDiceLeft(state, sheet)
  const conModifier = sheet.block.modifier.con
  const returns = shortRestReturns(state, sheet)
  const hitDicePips = (
    <Pips
      tone="heal"
      max={count}
      left={left}
      label="Hit die"
      onChange={(by) => quiet((current) => adjustHitDice(current, sheet, by))}
    />
  )
  const backOnLongRest = [
    `All hit points (${state.hp} → ${sheet.maxHp})`,
    'all spell slots',
    ...sheet.healingPools.map((pool) => pool.name),
    ...Object.values(sheet.limited).map((limited) => limited.name),
    'and all hit dice',
  ]

  return (
    <>
      <div className={COLUMN}>
        <SheetSection title="Rest">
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
              <div className="flex items-center gap-2">
                <span className="flex-1">
                  <b className="tabular-nums">
                    {left} of {count}
                  </b>{' '}
                  d{die} left · you’re at{' '}
                  <b className="tabular-nums">
                    {state.hp} / {sheet.maxHp}
                  </b>{' '}
                  HP
                </span>
                {hitDicePips}
              </div>
              <Hint>
                Roll a d{die}, add {signed(conModifier)} for your Constitution, and type the total.
              </Hint>
              <div className="flex items-center gap-2">
                <input
                  className="border-input bg-background focus:outline-primary h-[50px] w-full flex-1 rounded-xl border-2 px-3 text-[17px] font-semibold tabular-nums focus:outline-2 focus:outline-offset-1"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="HP you rolled"
                  aria-label="Hit points you rolled"
                  value={rolled}
                  onChange={(event) => setRolled(event.target.value.replace(/\D/g, ''))}
                />
                <PlayButton
                  tone="heal"
                  disabled={
                    !(Number(rolled) > 0) || left <= 0 || state.dead || state.hp >= sheet.maxHp
                  }
                  onClick={() => {
                    act((current) => spendHitDie(current, sheet, Number(rolled)), {
                      keepOpen: true,
                    })
                    setRolled('')
                  }}
                >
                  <Dices aria-hidden /> Spend 1 die
                </PlayButton>
              </div>
              {state.hp >= sheet.maxHp ? <Hint>You’re at full hit points.</Hint> : null}
              <h3 className="text-[15px] font-extrabold">2. Finish</h3>
              <Hint>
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
              </Hint>
              <PlayButton
                block
                variant="primary"
                onClick={() => act((current) => shortRest(current, sheet))}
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
                  act((current) => longRest(current, sheet))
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

        <SheetSection
          title={
            <>
              <Dices aria-hidden className={TONE_TEXT.heal} /> Hit dice
            </>
          }
        >
          <div className="bg-card flex min-h-[60px] items-center gap-1.5 rounded-2xl border py-1 pr-2 pl-3">
            <span className="min-w-0 flex-1">
              <b className="block leading-tight">d{die}</b>
              <small className="text-muted-foreground block text-[13px] tabular-nums">
                {left} of {count} left · spend them on a short rest
              </small>
            </span>
            {hitDicePips}
          </div>
        </SheetSection>
      </div>

      <div className={COLUMN}>
        <SheetSection title="Your numbers">
          <div className={cn('bg-card rounded-2xl border', KV)}>
            {sheet.scores.map((score) => (
              <div key={score.id} className={KV_ROW}>
                <span className="text-muted-foreground text-[13px] font-bold uppercase">
                  {score.label} {score.score}
                </span>
                <b className="tabular-nums">{signed(score.modifier)}</b>
              </div>
            ))}
          </div>
          <div className={cn('bg-card rounded-2xl border', KV)}>
            {sheet.skills.map((skill) => (
              <div key={skill.label} className={KV_ROW}>
                <span>{skill.label}</span>
                <b className="tabular-nums">{signed(skill.bonus)}</b>
              </div>
            ))}
            {sheet.facts.map((fact) => (
              <div key={fact.label} className={KV_ROW}>
                <span>{fact.label}</span>
                <b className="tabular-nums">{fact.value}</b>
              </div>
            ))}
          </div>
          <Hint>
            AC {sheet.ac}
            {sheet.armor ? `: ${sheet.armor}` : ''}. Skills listed are the ones you’re trained in.
          </Hint>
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
            <PlayButton
              size="sm"
              disabled={!state.effects.some((effect) => effect.by === 'dm')}
              onClick={() => act(endDmEffects)}
            >
              DM ends their effects
            </PlayButton>
          </div>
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
