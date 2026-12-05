import { TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

import { ABILITY_ICONS } from '#/lib/ability-icons'
import { TURN_COSTS, type ActionGroup, type TurnCost } from '#/lib/play-prototype-actions'
import { cn } from '#/lib/utils'

import { GROUP_LOOK, useGroupColour } from './groups'
import { CompactRow } from './layout'
import { TONES, TONE_TEXT } from './tones'

/**
 * One thing you can do, as a compact line: its icon in its group's colour, its name, the number
 * you need and what it costs on your turn. Tapping it opens its explanation and its buttons right
 * under it. A thing you can't do right now is dimmed and says why in a word.
 */
export function ActionRow({
  name,
  icon,
  group,
  cost,
  summary,
  warned,
  dimmed,
  open,
  onToggle,
  children,
}: {
  name: string
  /** Icon-catalog id of its own picture; the group's icon stands in without one. */
  icon?: string
  group: ActionGroup
  /** What it costs on a turn. Leave out for something that is always on. */
  cost?: TurnCost
  /** The number to roll with, or what is left of it: "+8 · 1d10 + 5", "1 of 2". */
  summary?: ReactNode
  /** Something on you changes its roll. */
  warned?: boolean
  /** Why it can't be done right now, in a word or two. */
  dimmed?: string
  open: boolean
  onToggle: () => void
  /** Its explanation and buttons, shown while open. */
  children?: ReactNode
}) {
  const colour = useGroupColour()
  const look = GROUP_LOOK[group]
  const Icon = (icon ? ABILITY_ICONS[icon] : undefined) ?? look.Icon
  return (
    <CompactRow
      className={cn(colour === 'edge' && ['border-l-4', look.edge], colour === 'tint' && look.tint)}
      lead={
        <span
          aria-hidden
          className={cn(
            'grid size-7 shrink-0 place-items-center rounded-lg border [&_svg]:size-[18px]',
            TONES[look.tone],
            dimmed && 'opacity-45',
          )}
        >
          <Icon />
        </span>
      }
      name={name}
      struck={Boolean(dimmed)}
      open={open}
      onToggle={onToggle}
      right={
        <>
          {dimmed ? (
            <span className="text-muted-foreground shrink-0 text-xs font-semibold">{dimmed}</span>
          ) : summary ? (
            <span
              className={cn(
                'shrink-0 text-[13px] font-semibold tabular-nums',
                warned ? TONE_TEXT.cond : 'text-muted-foreground',
              )}
            >
              {warned ? (
                <TriangleAlert aria-hidden className="mr-0.5 inline size-3.5 align-[-2px]" />
              ) : null}
              {summary}
            </span>
          ) : null}
          {cost ? <CostBadge cost={cost} /> : null}
        </>
      }
    >
      {children}
    </CompactRow>
  )
}

/** What something costs on your turn, as a small fixed-width badge: A, BA, R. */
export function CostBadge({ cost }: { cost: TurnCost }) {
  const { label, short } = TURN_COSTS[cost]
  return (
    <span
      title={label}
      className={cn(
        'border-border grid h-6 shrink-0 place-items-center rounded-md border px-1 text-[11px] font-extrabold',
        cost === 'longer' ? 'text-muted-foreground min-w-[46px]' : 'min-w-[28px]',
      )}
    >
      <span aria-hidden>{short}</span>
      <span className="sr-only">{label}</span>
    </span>
  )
}

/** A legend for the cost badges, shown once above the lists. */
export function CostLegend() {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1">
      {(['action', 'bonus', 'reaction'] as const).map((cost) => (
        <span key={cost} className="inline-flex items-center gap-1">
          <CostBadge cost={cost} /> {TURN_COSTS[cost].label}
        </span>
      ))}
    </span>
  )
}
