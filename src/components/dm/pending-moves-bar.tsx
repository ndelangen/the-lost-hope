import { ClipboardCopy, RotateCw, X } from 'lucide-react'
import { useState } from 'react'

import { Button } from '#/components/ui/button'
import { saveRecordEdits } from '#/lib/dev-records'
import {
  agentPrompt,
  forgetMoves,
  markMoveFailed,
  moveOnMap,
  type PendingMove,
} from '#/lib/pending-map-moves'

/**
 * The DM's map moves that the data does not show yet: which they are, and ways to hand them to an
 * agent, save them again, or let them go.
 */
export function PendingMovesBar({
  moves,
  everyMove,
  asset,
}: {
  /** The pending moves on this map. */
  moves: readonly PendingMove[]
  /** Every pending move, on any map, for the agent prompt. */
  everyMove: readonly PendingMove[]
  asset: { width: number; height: number }
}) {
  const [note, setNote] = useState<string>()
  const [busy, setBusy] = useState(false)
  if (moves.length === 0) return null
  const failed = moves.filter((move) => move.error)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(agentPrompt(everyMove))
      setNote(
        everyMove.length === moves.length
          ? 'Prompt copied.'
          : `Prompt copied, with ${everyMove.length - moves.length} moves on other maps too.`,
      )
    } catch {
      setNote('Could not copy. Is the page in focus?')
    }
  }

  const saveAgain = async () => {
    setBusy(true)
    setNote('Saving again…')
    for (const move of moves) {
      try {
        // oxlint-disable-next-line no-await-in-loop -- the dev server saves one record at a time
        await saveRecordEdits('location', move.key, [
          { op: 'set', path: ['at'], value: moveOnMap(move, asset), overwrite: true },
        ])
        markMoveFailed(move.key, undefined)
      } catch (failure) {
        markMoveFailed(move.key, (failure as Error).message)
      }
    }
    setBusy(false)
    setNote('Saved again. Each move clears once the data shows it.')
  }

  return (
    <div className="flex basis-full flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-amber-500/40 bg-amber-500/10 px-3 py-2">
      <div className="grid gap-0.5 text-sm">
        <p className="font-medium">
          {moves.length === 1 ? '1 move' : `${moves.length} moves`} not in the data yet:{' '}
          {moves.map((move) => move.name).join(', ')}
        </p>
        <output className="text-muted-foreground text-xs">
          {note ??
            (failed.length > 0
              ? `Not saved: ${failed[0].error}`
              : 'Kept in this browser until the data shows them.')}
        </output>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={() => void copy()}>
          <ClipboardCopy className="size-3.5" aria-hidden /> Copy prompt for agent
        </Button>
        <Button size="sm" variant="ghost" disabled={busy} onClick={() => void saveAgain()}>
          <RotateCw className="size-3.5" aria-hidden /> Save again
        </Button>
        <Button
          size="sm"
          variant="ghost"
          aria-label="Forget these moves"
          title="Forget these moves"
          onClick={() => {
            if (window.confirm('Forget these moves? The places stay where the data has them.'))
              forgetMoves(moves.map((move) => move.key))
          }}
        >
          <X className="size-3.5" aria-hidden />
        </Button>
      </div>
    </div>
  )
}
