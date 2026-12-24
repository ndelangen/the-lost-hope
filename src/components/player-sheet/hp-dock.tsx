import { Heart, ShieldPlus, Sword, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { cn } from '#/lib/utils'

import { PlayButton } from './controls'
import { damageTaken, DamageNotes } from './damage-notes'
import { Hint } from './layout'
import { NumberKeys } from './number-keys'
import { Term, TermNote } from './terms'
import { TONE_TEXT, TONES, type Tone } from './tones'

const KINDS = {
  damage: { tone: 'hurt', label: 'Damage', icon: <Sword aria-hidden />, ask: 'How much damage?' },
  heal: { tone: 'heal', label: 'Heal', icon: <Heart aria-hidden />, ask: 'How much healing?' },
  temp: { tone: 'temp', label: 'Temp', icon: <ShieldPlus aria-hidden />, ask: 'How many temp HP?' },
} as const satisfies Record<string, { tone: Tone; label: string; icon: ReactNode; ask: string }>

type Kind = keyof typeof KINDS

/**
 * The "HP dock" way to change hit points: your hit points sit on top of the tabs, always under your thumb. You
 * say what happened first (Damage, Heal, Temp), then type the number; the keys open above the
 * button you tapped, and one confirm says what it will do.
 */
export function HpDock({
  hp,
  maxHp,
  temp,
  afterDamage,
  disabled,
  resists,
  atZero,
  killsOutright,
  onDamage,
  onHeal,
  onTemp,
  onClearTemp,
}: {
  hp: number
  maxHp: number
  temp: number
  /** The hit points a hit of this size would leave, temp HP counted. */
  afterDamage: (amount: number) => number
  /** Nothing applies to the dead. */
  disabled: boolean
  /** What the character takes half damage of. */
  resists: readonly string[]
  /** At 0 HP, where a critical hit counts for two failed death saves. */
  atZero: boolean
  /** Whether a hit of this size kills without death saves. */
  killsOutright: (amount: number) => boolean
  onDamage: (amount: number, critical: boolean) => void
  onHeal: (amount: number) => void
  onTemp: (amount: number) => void
  onClearTemp: () => void
}) {
  const [kind, setKind] = useState<Kind>()
  const [digits, setDigits] = useState('')
  const [critical, setCritical] = useState(false)
  const [half, setHalf] = useState(false)
  const amount = Number(digits || 0)
  const taken = damageTaken(amount, half)
  const low = hp <= maxHp / 4
  const done = (apply: () => void) => {
    setKind(undefined)
    setDigits('')
    setCritical(false)
    setHalf(false)
    apply()
  }
  const confirm: Record<Kind, { say: string; preview: string; apply: () => void }> = {
    damage: {
      say: `Take ${taken} damage`,
      preview: `${hp} → ${afterDamage(taken)} HP`,
      apply: () => onDamage(taken, critical),
    },
    heal: {
      say: `Heal ${amount}`,
      preview: `${hp} → ${Math.min(maxHp, hp + amount)} HP`,
      apply: () => onHeal(amount),
    },
    temp: {
      say: `Set temp HP to ${amount}`,
      preview: temp ? `replaces your ${temp}` : 'damage eats these first',
      apply: () => onTemp(amount),
    },
  }
  return (
    <div className="bg-background/95 fixed inset-x-0 bottom-[calc(62px+env(safe-area-inset-bottom))] z-30 max-h-[calc(100dvh-62px)] overflow-y-auto border-t backdrop-blur">
      <div className="mx-auto grid max-w-[560px] gap-2 px-3 py-2 md:max-w-[880px] md:px-5">
        {kind ? (
          <div
            className={cn('bg-card grid gap-2 rounded-2xl border-2 p-2.5', TONES[KINDS[kind].tone])}
          >
            <div className="text-foreground flex items-center gap-2">
              <h3 className="flex-1 pl-1 text-[15px] font-extrabold">{KINDS[kind].ask}</h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setKind(undefined)}
                className="text-muted-foreground grid size-10 cursor-pointer place-items-center rounded-xl"
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>
            <div className="text-foreground grid gap-2">
              <NumberKeys digits={digits} onDigits={setDigits} />
            </div>
            {kind === 'damage' ? (
              <DamageNotes
                amount={amount}
                half={half}
                onHalf={setHalf}
                resists={resists}
                atZero={atZero}
                fatal={taken > 0 && killsOutright(taken)}
                critical={critical}
                onCritical={setCritical}
              />
            ) : null}
            <PlayButton
              block
              tone={KINDS[kind].tone}
              disabled={!(kind === 'damage' ? taken : amount) || disabled}
              onClick={() => done(confirm[kind].apply)}
              className="min-h-[58px] flex-col gap-px"
            >
              <span className="flex items-center gap-1.5">
                {KINDS[kind].icon} {amount ? confirm[kind].say : 'Type the number'}
              </span>
              <small className="min-h-[15px] text-xs font-semibold tabular-nums opacity-85">
                {amount ? confirm[kind].preview : ''}
              </small>
            </PlayButton>
            {kind === 'temp' ? (
              <>
                <Hint>
                  <Term at="dock" term="temp">
                    Temp HP
                  </Term>{' '}
                  don’t stack: a new amount replaces the old one.
                  {temp ? (
                    <>
                      {' '}
                      <button
                        type="button"
                        onClick={() => done(onClearTemp)}
                        className="cursor-pointer border-b-[1.5px] border-dotted border-current"
                      >
                        Remove your {temp} temp HP
                      </button>
                    </>
                  ) : null}
                </Hint>
                <TermNote at="dock" />
              </>
            ) : null}
          </div>
        ) : null}
        <div className="grid grid-cols-[auto_1fr_1fr_1fr] items-center gap-1.5">
          <div className="grid min-w-[74px] pr-1 leading-none" aria-label="Your hit points">
            <span className="flex items-baseline gap-1">
              <Heart
                aria-hidden
                className={cn('size-4 shrink-0 self-center', TONE_TEXT[low ? 'hurt' : 'heal'])}
              />
              <b className={cn('text-[22px] font-extrabold tabular-nums', low && TONE_TEXT.hurt)}>
                {hp}
              </b>
              <span className="text-muted-foreground text-xs tabular-nums">/ {maxHp}</span>
            </span>
            {temp ? (
              <span className={cn('mt-0.5 text-xs font-bold tabular-nums', TONE_TEXT.temp)}>
                +{temp} temp
              </span>
            ) : null}
          </div>
          {(Object.keys(KINDS) as Kind[]).map((key) => (
            <PlayButton
              key={key}
              size="sm"
              tone={KINDS[key].tone}
              aria-expanded={kind === key}
              onClick={() => {
                setDigits('')
                setKind((current) => (current === key ? undefined : key))
              }}
              className={cn('min-h-12 px-1.5', kind && kind !== key && 'opacity-50')}
            >
              {KINDS[key].icon} {KINDS[key].label}
            </PlayButton>
          ))}
        </div>
      </div>
    </div>
  )
}
