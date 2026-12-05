import { TriangleAlert } from 'lucide-react'

import { RuleExplanation } from '#/components/rule-term'
import type { PlayEffect } from '#/lib/play-prototype'
import {
  checkBonus,
  checkNotes,
  PASSIVE_CHECKS,
  passiveScore,
  type SheetCheck,
} from '#/lib/play-prototype-checks'
import { ruleRef } from '#/lib/rules'
import { signed } from '#/lib/stat-block'
import { cn } from '#/lib/utils'

import { Tag } from './controls'
import { DetailRow, Hint, Inline } from './layout'
import { TONE_TEXT } from './tones'

const TRAINING = { none: undefined, proficient: 'trained', expert: 'expert' } as const

/**
 * One skill: what you add to the d20 right now, whether you're trained in it, and, right on the
 * row, what a condition on you does to the roll. Tapping it explains the skill under it.
 */
export function CheckRow({
  check,
  effects,
  open,
  onToggle,
}: {
  check: SheetCheck
  /** What is on you right now. */
  effects: readonly PlayEffect[]
  open: boolean
  onToggle: () => void
}) {
  const notes = checkNotes(effects, check)
  const bonus = signed(checkBonus(check, notes))
  const training = TRAINING[check.training]
  return (
    <DetailRow
      name={
        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          {check.name}
          {training ? (
            <Tag className={cn(check.training === 'expert' && 'border-primary text-foreground')}>
              {training}
            </Tag>
          ) : null}
        </span>
      }
      sub={
        <>
          {check.abilityName}
          {notes.map((note) => (
            <span key={note.from} className={cn('block font-bold', TONE_TEXT.cond)}>
              <TriangleAlert aria-hidden className="mr-1 inline size-3.5 align-[-2px]" />
              {note.short} · {note.from}
            </span>
          ))}
        </>
      }
      open={open}
      onToggle={onToggle}
      right={
        <b
          className={cn(
            'min-w-[46px] pr-1.5 text-right text-[22px] tabular-nums',
            notes.length > 0 && TONE_TEXT.cond,
          )}
        >
          {bonus}
        </b>
      }
    >
      {open ? (
        <Inline>
          <p>
            Roll a d20 and add <b className="tabular-nums">{bonus}</b>.
          </p>
          {notes.map((note) => (
            <p
              key={note.from}
              className="rounded-[10px] border border-amber-400/50 bg-amber-400/10 px-2.5 py-2 text-sm"
            >
              {note.why}
            </p>
          ))}
          <RuleExplanation rule={ruleRef(check.key)} />
          <Hint>
            {check.training === 'none'
              ? `You’re not trained in it: this is your bare ${check.abilityName}.`
              : check.training === 'expert'
                ? `You’re an expert: ${check.abilityName} plus twice your proficiency bonus.`
                : `You’re trained: ${check.abilityName} plus your proficiency bonus.`}
          </Hint>
        </Inline>
      ) : null}
    </DetailRow>
  )
}

/** The scores a DM uses without asking you to roll, lowered by what is on you. */
export function PassiveScores({
  checks,
  effects,
}: {
  checks: readonly SheetCheck[]
  effects: readonly PlayEffect[]
}) {
  const passives = PASSIVE_CHECKS.flatMap(
    (key) => checks.find((check) => check.key === key) ?? [],
  ).map((check) => {
    const notes = checkNotes(effects, check)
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
              'bg-card grid place-items-center rounded-xl border px-1 py-1.5 text-center',
              score !== usual && 'border-amber-400/55',
            )}
          >
            <span className="text-muted-foreground text-[11px] leading-tight font-bold uppercase">
              {check.name}
            </span>
            <b className={cn('text-lg tabular-nums', score !== usual && TONE_TEXT.cond)}>{score}</b>
          </div>
        ))}
      </div>
      <Hint>
        Passive scores: your DM uses these without asking you to roll.
        {lowered ? ' They’re lower right now because of what’s on you.' : ''}
      </Hint>
    </>
  )
}
