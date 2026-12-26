import { cn } from '#/lib/utils'

import { SlotPips } from './slot-pips'

export type CastLevel = {
  id: string
  /** "Level 2", "Ritual". */
  label: string
  /** How many of it are left, shown as dots. Not given for a way that spends nothing. */
  count?: { left: number; max: number }
  /** What to say in place of a count: "no slot". */
  note?: string
}

const isOut = ({ count }: CastLevel) => Boolean(count && count.left <= 0)

function LevelFace({ level }: { level: CastLevel }) {
  return (
    <>
      {level.label}
      {level.count ? (
        <SlotPips {...level.count} className="justify-center" />
      ) : (
        <span className="text-xs font-medium opacity-80">{level.note}</span>
      )}
    </>
  )
}

/**
 * Picks the level to look at a spell on, before casting it. Each level shows the slots left of it
 * as dots. A spell with one way to cast it shows that way and its dots, with nothing to pick.
 */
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
  const [only] = levels
  if (levels.length === 1 && only)
    return (
      <p
        className={cn(
          'border-border bg-muted flex min-h-11 items-center justify-between gap-3 rounded-xl border px-3 text-sm font-bold',
          isOut(only) && 'text-muted-foreground',
        )}
      >
        <LevelFace level={only} />
      </p>
    )
  return (
    <fieldset
      aria-label={`Level to cast ${spell} at`}
      className="border-border bg-muted flex min-w-0 flex-wrap gap-1 rounded-xl border p-1"
    >
      {levels.map((level) => (
        <button
          key={level.id}
          type="button"
          aria-pressed={level.id === chosen}
          onClick={() => onChoose(level.id)}
          className={cn(
            'grid min-h-12 min-w-[72px] flex-1 cursor-pointer place-content-center gap-1 rounded-lg px-2 text-center text-sm leading-tight font-bold whitespace-nowrap',
            level.id === chosen ? 'bg-primary text-primary-foreground' : 'hover:bg-card',
            isOut(level) && level.id !== chosen && 'text-muted-foreground',
          )}
        >
          <LevelFace level={level} />
        </button>
      ))}
    </fieldset>
  )
}
