import { ChevronRight, MessageCircleQuestion } from 'lucide-react'

import { cn } from '#/lib/utils'

import { PANEL_PART } from './layout'

/** The way to this character's suggestions, and how many still wait for the player. */
export function SuggestionsLink({
  name,
  total,
  open,
  onOpen,
}: {
  name: string
  total: number
  open: number
  onOpen: () => void
}) {
  if (!total) return null
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        PANEL_PART,
        'bg-card active:bg-accent flex min-h-[60px] w-full cursor-pointer items-center gap-2.5 rounded-2xl border px-3 py-2 text-left',
      )}
    >
      <MessageCircleQuestion aria-hidden className="size-6 shrink-0" />
      <span className="min-w-0 flex-1">
        <b className="block leading-tight">Suggestions for {name}</b>
        <small className="text-muted-foreground mt-px block text-[13px] leading-snug">
          {open ? `${open} waiting for your answer` : 'All answered'}
        </small>
      </span>
      <ChevronRight aria-hidden className="text-muted-foreground size-5 shrink-0" />
    </button>
  )
}
