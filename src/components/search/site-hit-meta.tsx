import { EyeOff } from 'lucide-react'

/** What sets a hit in time and, for the DM, apart: its day, and whether the party has met it. */
export function SiteHitMeta({ when, unmet }: { when?: string; unmet?: boolean }) {
  if (!when && !unmet) return null
  return (
    <span className="text-muted-foreground flex shrink-0 items-center gap-2 text-xs whitespace-nowrap tabular-nums">
      {unmet ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-medium text-amber-800 dark:text-amber-200">
          <EyeOff aria-hidden className="size-3" />
          Not met
        </span>
      ) : null}
      {when}
    </span>
  )
}
