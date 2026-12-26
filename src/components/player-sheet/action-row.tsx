import { Circle, CircleDashed, Hourglass, Pin, Triangle, TriangleAlert, Undo2 } from 'lucide-react'
import type { ReactNode } from 'react'

import { ABILITY_ICONS } from '#/lib/ability-icons'
import type { ActionGroup, TurnCost } from '#/lib/player-sheet-actions'
import { cn } from '#/lib/utils'

import { GROUP_LOOK } from './groups'
import { CompactRow } from './layout'
import { TONES, TONE_TEXT } from './tones'

/**
 * One thing you can do, as a compact line: its icon in its group's colour, its name and the number
 * you need; the list it is in says what it costs on your turn. Tapping it opens its explanation and its buttons right
 * under it. A thing you can't do right now is dimmed and says why in a word.
 */
export function ActionRow({
  name,
  icon,
  group,
  summary,
  pinned,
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
  /** The number to roll with, or what is left of it: "+8 · 1d10 + 5", "1 of 2". */
  summary?: ReactNode
  /** The player keeps it at the top of its list. */
  pinned?: boolean
  /** Something on you changes its roll. */
  warned?: boolean
  /** Why it can't be done right now, in a word or two. */
  dimmed?: string
  open: boolean
  onToggle: () => void
  /** Its explanation and buttons, shown while open. */
  children?: ReactNode
}) {
  const look = GROUP_LOOK[group]
  const Icon = (icon ? ABILITY_ICONS[icon] : undefined) ?? look.Icon
  return (
    <CompactRow
      className={cn('border-l-4', look.edge)}
      lead={
        <span
          aria-hidden
          // Where the row's own moments play, such as the spark of a cast.
          data-tile
          className={cn(
            'sheet-tile grid size-8 shrink-0 place-items-center rounded-lg border [&_svg]:size-5',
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
          {pinned ? (
            <Pin aria-label="Pinned" className="text-muted-foreground size-3.5 shrink-0" />
          ) : null}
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
        </>
      }
    >
      {children}
    </CompactRow>
  )
}

/**
 * The mark of what something costs on your turn, in the plain text colour: a filled circle for an
 * action, an open triangle for a bonus action. Shape tells them apart, so colour keeps meaning
 * what a thing does.
 */
export function CostMarker({ cost }: { cost: TurnCost }) {
  if (cost === 'action') return <Circle aria-hidden className="fill-current" />
  if (cost === 'bonus') return <Triangle aria-hidden className="stroke-[2.5]" />
  if (cost === 'reaction') return <Undo2 aria-hidden />
  if (cost === 'free') return <CircleDashed aria-hidden />
  return <Hourglass aria-hidden />
}
