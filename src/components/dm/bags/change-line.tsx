import { Undo2 } from 'lucide-react'

import { Button } from '#/components/ui/button'
import type { Net } from '#/lib/bag-log'
import { markText, type AuditRow } from '#/lib/dm-bags'
import { cn } from '#/lib/utils'

/** A change the DM asked to take back that the bags no longer allow as it was logged. */
export type TakeBackAsk = {
  /** What is missing, and where a choice had to be made. */
  notes: readonly string[]
  /** Something of it can still be taken back. */
  can: boolean
}

export type LineView = AuditRow & { ask?: TakeBackAsk }

export type LineActions = {
  onTakeBack: (line: string) => void
  /** Takes back what can still be taken back, after the notes were read. */
  onConfirm: (line: string) => void
  onLeave: () => void
}

const STEP_TONE = {
  in: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
  out: 'border-red-500/50 bg-red-500/10 text-red-800 dark:text-red-300',
  moved: 'border-border bg-muted/60',
} as const

const chip = 'rounded-md border px-1.5 py-0.5 text-xs font-semibold tabular-nums whitespace-nowrap'

/**
 * What a period did to a count, as a chip. A change from the player's own sheet is drawn solid, so
 * it stands out; one only the DM made is drawn quiet.
 */
export function MarkChip({ mark, className }: { mark: Net; className?: string }) {
  const tone = mark.net > 0 ? STEP_TONE.in : mark.net < 0 ? STEP_TONE.out : AMBER
  return (
    <span
      className={cn(
        chip,
        mark.byPlayer ? tone : 'border-border text-muted-foreground border-dashed',
        className,
      )}
    >
      {markText(mark)}
      {mark.byPlayer ? null : <span className="font-normal"> DM</span>}
    </span>
  )
}

const AMBER = 'border-amber-500/60 bg-amber-500/15 text-amber-900 dark:text-amber-200'

/** What a mark says to a screen reader and on hover. */
export const markTitle = (mark: Net) =>
  `${markText(mark)} in this period, in ${mark.changes} ${mark.changes === 1 ? 'change' : 'changes'}, ${
    mark.byPlayer === 0
      ? 'all yours'
      : mark.byPlayer === mark.changes
        ? 'all from the player’s sheet'
        : `${mark.byPlayer} from the player’s sheet`
  }`

/**
 * One logged change: when, who made it, whose bag, and what moved, with a button that takes it
 * back. `onShowItem` makes each item a button that shows it on the board.
 */
export function ChangeLine({
  line,
  actions,
  onShowItem,
  showWhose = true,
}: {
  line: LineView
  actions: LineActions
  onShowItem?: (owner: string, name: string) => void
  /** Off where the bag's owner is already clear. */
  showWhose?: boolean
}) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)] gap-1.5 py-1.5">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-muted-foreground text-xs tabular-nums">{line.when}</span>
        <span className="text-xs font-semibold">
          {line.who}
          {showWhose ? <span className="font-normal"> · {line.whose}</span> : null}
        </span>
        <ul className={cn('flex flex-wrap gap-1', line.takenBack && 'opacity-60')}>
          {line.steps.map((step) => (
            <li key={step.text}>
              {onShowItem && step.name ? (
                <button
                  type="button"
                  className={cn(chip, STEP_TONE[step.tone], 'cursor-pointer hover:underline')}
                  title={`Show ${step.name} on the board`}
                  onClick={() => onShowItem(line.owner, step.name!)}
                >
                  {step.text}
                </button>
              ) : (
                <span className={cn(chip, STEP_TONE[step.tone])}>{step.text}</span>
              )}
            </li>
          ))}
        </ul>
        <span className="ml-auto">
          {line.takenBack ? (
            <span className="text-muted-foreground text-xs">Taken back</span>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 gap-1 px-1.5"
              aria-label={`Take back ${line.steps.map((step) => step.text).join(', ')}, ${line.whose}, ${line.when}`}
              onClick={() => actions.onTakeBack(line.id)}
            >
              <Undo2 aria-hidden className="size-3.5" /> Take back
            </Button>
          )}
        </span>
      </div>
      {line.ask ? (
        <div
          role="alert"
          className="grid gap-1.5 rounded-lg border border-amber-500/60 bg-amber-500/10 p-2 text-sm"
        >
          <p className="font-semibold">
            {line.ask.can
              ? 'This can’t be taken back exactly as it was logged.'
              : 'Nothing of this is left to take back.'}
          </p>
          <ul className="grid list-disc gap-0.5 pl-5">
            {line.ask.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-1.5">
            {line.ask.can ? (
              <Button size="sm" variant="primary" onClick={() => actions.onConfirm(line.id)}>
                Take back what can be
              </Button>
            ) : null}
            <Button size="sm" onClick={actions.onLeave}>
              {line.ask.can ? 'Leave it' : 'Close'}
            </Button>
          </div>
        </div>
      ) : null}
    </li>
  )
}
