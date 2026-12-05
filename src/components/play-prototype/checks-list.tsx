import { TriangleAlert } from 'lucide-react'

import { RuleExplanation } from '#/components/rule-term'
import {
  checkBonus,
  checkNotes,
  PASSIVE_CHECKS,
  passiveScore,
  type SheetCheck,
} from '#/lib/play-prototype-checks'
import type { OnYou } from '#/lib/play-prototype-rolls'
import { ruleRef } from '#/lib/rules'
import { signed } from '#/lib/stat-block'
import { cn } from '#/lib/utils'

import { Tag } from './controls'
import { useHelp } from './help'
import { CompactRow, Hint, Inline } from './layout'
import { RollNotes } from './roll-notes'
import { Term, TermNote } from './terms'
import { TONE_TEXT } from './tones'

const TRAINING = { none: undefined, proficient: 'trained', expert: 'expert' } as const

type On = Pick<OnYou, 'effects' | 'exhaustion'>

/**
 * One skill as a compact line: what you add to the d20 right now, whether you're trained in it,
 * and a warning mark when something on you changes the roll. Tapping it explains the skill.
 */
export function CheckRow({
  check,
  on,
  open,
  onToggle,
}: {
  check: SheetCheck
  /** What is on you right now. */
  on: On
  open: boolean
  onToggle: () => void
}) {
  const help = useHelp()
  const notes = checkNotes(on, check)
  const bonus = signed(checkBonus(check, notes))
  const training = TRAINING[check.training]
  return (
    <CompactRow
      name={
        <>
          {check.name}
          {training ? (
            <Tag
              className={cn(
                'ml-1.5 align-[1px]',
                check.training === 'expert' && 'border-primary text-foreground',
              )}
            >
              {training}
            </Tag>
          ) : null}
        </>
      }
      open={open}
      onToggle={onToggle}
      className="pl-1"
      right={
        <>
          {notes.length ? (
            <span className={cn('shrink-0 text-xs font-bold', TONE_TEXT.cond)}>
              <TriangleAlert aria-hidden className="mr-0.5 inline size-3.5 align-[-2px]" />
              {notes[0]!.disadvantage ? 'Disadv.' : notes[0]!.short}
            </span>
          ) : null}
          <b
            className={cn(
              'min-w-[38px] pr-1 text-right text-[19px] tabular-nums',
              notes.length > 0 && TONE_TEXT.cond,
            )}
          >
            {bonus}
          </b>
        </>
      }
    >
      <Inline>
        <p>
          Roll a d20 and add <b className="tabular-nums">{bonus}</b>.
        </p>
        <RollNotes notes={notes} />
        {help ? <RuleExplanation rule={ruleRef(check.key)} /> : null}
        <Hint>
          {check.training === 'none'
            ? `You’re not trained in it: this is your bare ${check.abilityName}.`
            : check.training === 'expert'
              ? `You’re an expert: ${check.abilityName} plus twice your proficiency bonus.`
              : `You’re trained: ${check.abilityName} plus your proficiency bonus.`}
        </Hint>
      </Inline>
    </CompactRow>
  )
}

/** The scores a DM uses without asking you to roll, lowered by what is on you. */
export function PassiveScores({ checks, on }: { checks: readonly SheetCheck[]; on: On }) {
  const passives = PASSIVE_CHECKS.flatMap(
    (key) => checks.find((check) => check.key === key) ?? [],
  ).map((check) => {
    const notes = checkNotes(on, check)
    return { check, score: passiveScore(check, notes), usual: passiveScore(check, []) }
  })
  const lowered = passives.some(({ score, usual }) => score !== usual)
  return (
    <>
      <div className="grid grid-cols-3 gap-[5px]">
        {passives.map(({ check, score, usual }) => (
          <div
            key={check.key}
            className={cn(
              'bg-card grid place-items-center rounded-xl border px-1 py-1 text-center',
              score !== usual && 'border-amber-400/55',
            )}
          >
            <span className="text-muted-foreground text-[11px] leading-tight font-bold uppercase">
              {check.name}
            </span>
            <b className={cn('text-[17px] tabular-nums', score !== usual && TONE_TEXT.cond)}>
              {score}
            </b>
          </div>
        ))}
      </div>
      <Hint>
        <Term at="passive" term="passive">
          Passive scores
        </Term>
        : your DM uses these without asking you to roll.
        {lowered ? ' They’re lower right now because of what’s on you.' : ''}
      </Hint>
      <TermNote at="passive" />
    </>
  )
}
