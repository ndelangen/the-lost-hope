import { Undo2 } from 'lucide-react'

import type { HistoryEntry } from '#/lib/play-prototype-history'

import { BottomSheet } from './bottom-sheet'
import { PlayButton } from './controls'
import { Hint } from './layout'

/**
 * Your last changes, newest first, each with a button that takes the sheet back to just before
 * it, undoing everything you did after it too.
 */
export function HistorySheet({
  history,
  onUndo,
  onClose,
}: {
  history: readonly HistoryEntry[]
  onUndo: (id: number) => void
  onClose: () => void
}) {
  return (
    <BottomSheet label="Your last changes" onClose={onClose}>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <h2 className="text-[17px] leading-tight font-extrabold">Your last changes</h2>
          <Hint>Newest first. Undoing one also undoes everything above it.</Hint>
        </div>
        <PlayButton size="sm" variant="primary" onClick={onClose}>
          Done
        </PlayButton>
      </div>
      {history.length ? (
        <ol className="bg-card divide-border m-0 list-none divide-y rounded-2xl border p-0">
          {history.map((entry, index) => (
            <li key={entry.id} className="flex min-h-12 items-center gap-2 py-1 pr-1.5 pl-3">
              <span className="min-w-0 flex-1 text-sm">{entry.said}</span>
              <PlayButton
                size="sm"
                variant="plain"
                aria-label={`Undo back to before: ${entry.said}`}
                onClick={() => onUndo(entry.id)}
              >
                <Undo2 aria-hidden /> {index === 0 ? 'Undo' : `Undo ${index + 1}`}
              </PlayButton>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-muted-foreground rounded-xl border border-dashed px-3 py-2 text-sm">
          Nothing to undo yet. The sheet remembers your last ten changes while it is open.
        </p>
      )}
    </BottomSheet>
  )
}
