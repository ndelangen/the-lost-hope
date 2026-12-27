import { Undo2 } from 'lucide-react'

import { cn } from '#/lib/utils'

import { ENTER } from './motion'

/** What just changed, said once above the tabs, with one tap to take it back. */
export function UndoToast({
  message,
  note,
  onUndo,
  aboveDock,
}: {
  message: string
  /** Something to remember now, under the message. */
  note?: string
  onUndo?: () => void
  /** Something else sits on top of the tabs: say it above that. */
  aboveDock?: boolean
}) {
  return (
    <div
      aria-live="polite"
      className={cn(
        'pointer-events-none fixed inset-x-0 z-40 flex justify-center px-3',
        aboveDock
          ? 'bottom-[calc(140px+env(safe-area-inset-bottom))]'
          : 'bottom-[calc(74px+env(safe-area-inset-bottom))]',
      )}
    >
      <output
        ref={ENTER.toast}
        className="bg-foreground text-background pointer-events-auto grid w-full max-w-[536px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2.5 rounded-2xl py-2 pr-2 pl-3.5 text-sm font-semibold shadow-[0_10px_30px_rgb(0_0_0/0.5)] md:max-w-[520px]"
      >
        <span className="min-w-0">{message}</span>
        {onUndo ? (
          <button
            type="button"
            onClick={onUndo}
            className="sheet-key inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-black/10 px-3.5 font-extrabold dark:bg-black/10"
          >
            <Undo2 aria-hidden className="size-5" /> Undo
          </button>
        ) : null}
        {/* The note runs the toast's whole width, under the Undo button too: fewer, longer lines. */}
        {note ? (
          <span className="col-span-2 pt-1 pr-1.5 pb-0.5 text-[13px] font-normal opacity-80">
            {note}
          </span>
        ) : null}
      </output>
    </div>
  )
}
