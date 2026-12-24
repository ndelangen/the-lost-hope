import { cn } from '#/lib/utils'

export type CastLevel = {
  id: string
  /** "Level 2", "Ritual". */
  label: string
  /** What is left of it: "3 left", "no slot". */
  left: string
  /** Nothing is left of it: it can still be looked at, not cast. */
  out: boolean
}

/** Picks the level to look at a spell on, before casting it. */
export function CastLevelToggle({
  spell,
  levels,
  chosen,
  onChoose,
}: {
  /** The spell's name, for screen readers. */
  spell: string
  levels: readonly CastLevel[]
  chosen: string
  onChoose: (id: string) => void
}) {
  return (
    <fieldset
      aria-label={`Level to cast ${spell} at`}
      className="border-border bg-muted flex min-w-0 flex-wrap gap-1 rounded-xl border p-1"
    >
      {levels.map(({ id, label, left, out }) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === chosen}
          onClick={() => onChoose(id)}
          className={cn(
            'grid min-h-11 min-w-[72px] flex-1 cursor-pointer place-content-center rounded-lg px-2 text-center text-sm leading-tight font-bold whitespace-nowrap',
            id === chosen ? 'bg-primary text-primary-foreground' : 'hover:bg-card',
            out && 'opacity-60',
          )}
        >
          {label}
          <span className="text-xs font-medium tabular-nums opacity-80">{left}</span>
        </button>
      ))}
    </fieldset>
  )
}
