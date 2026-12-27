import { X } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { Select } from '#/components/ui/select'

import { ChangeLine, type LineActions, type LineView } from './change-line'

export type AuditGroup = {
  /** The period's name: a session evening, or the time at home between two. */
  label: string
  lines: readonly LineView[]
}

export type AuditFilters = {
  owner?: string
  by?: 'dm' | 'player'
  /** The item the log is narrowed to, by name. */
  item?: string
}

/**
 * The log: every change to a bag or purse, newest first, under the period it fell in. It narrows
 * to one character, to who made the change, or to one item, and each change can be taken back.
 */
export function BagAudit({
  groups,
  owners,
  filters,
  onFilter,
  onShowItem,
  actions,
  wider,
}: {
  groups: readonly AuditGroup[]
  owners: readonly { owner: string; name: string }[]
  filters: AuditFilters
  /** Changes the filters it names; `undefined` clears one. */
  onFilter: (patch: {
    owner?: string | undefined
    by?: 'dm' | 'player' | undefined
    item?: undefined
  }) => void
  /** Shows an item of a line in its bag on the board. */
  onShowItem: (owner: string, name: string) => void
  actions: LineActions
  /** Widens the log to everything recorded, where it shows one period. */
  wider?: () => void
}) {
  const count = groups.reduce((sum, group) => sum + group.lines.length, 0)
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-end gap-2">
        <div className="grid gap-0.5 text-xs font-semibold">
          <span aria-hidden>Whose bag</span>
          <Select
            aria-label="Whose bag"
            value={filters.owner ?? ''}
            className="h-9"
            containerClassName="w-40"
            onChange={(event) => onFilter({ owner: event.target.value || undefined })}
          >
            <option value="">Everyone</option>
            {owners.map(({ owner, name }) => (
              <option key={owner} value={owner}>
                {name}
              </option>
            ))}
          </Select>
        </div>
        <div className="grid gap-0.5 text-xs font-semibold">
          <span aria-hidden>Made by</span>
          <Select
            aria-label="Made by"
            value={filters.by ?? ''}
            className="h-9"
            containerClassName="w-40"
            onChange={(event) =>
              onFilter({
                by:
                  event.target.value === 'dm' || event.target.value === 'player'
                    ? event.target.value
                    : undefined,
              })
            }
          >
            <option value="">Anyone</option>
            <option value="player">A player’s sheet</option>
            <option value="dm">The DM</option>
          </Select>
        </div>
        {filters.item ? (
          <Button
            size="sm"
            className="h-9"
            aria-label={`Only ${filters.item}. Show every item again`}
            onClick={() => onFilter({ item: undefined })}
          >
            Only {filters.item} <X aria-hidden className="size-3.5" />
          </Button>
        ) : null}
        <p className="text-muted-foreground ml-auto text-sm tabular-nums" aria-live="polite">
          {count} {count === 1 ? 'change' : 'changes'}
        </p>
      </div>

      {groups.map((group) => (
        <section key={group.label} aria-label={group.label} className="grid gap-1">
          <h2 className="text-muted-foreground flex items-baseline justify-between text-xs font-semibold tracking-wider uppercase">
            {group.label}
            <span className="tabular-nums">{group.lines.length}</span>
          </h2>
          <ul className="border-border bg-card divide-border grid divide-y rounded-2xl border-2 px-3">
            {group.lines.map((line) => (
              <ChangeLine key={line.id} line={line} actions={actions} onShowItem={onShowItem} />
            ))}
          </ul>
        </section>
      ))}
      {count === 0 ? (
        <p className="border-border text-muted-foreground rounded-2xl border-2 border-dashed p-4 text-sm">
          No changes{filters.owner || filters.by || filters.item ? ' match' : ' were recorded'}.
        </p>
      ) : null}
      {wider ? (
        <Button size="sm" variant="ghost" className="justify-self-start" onClick={wider}>
          Show everything recorded
        </Button>
      ) : null}
      <p className="text-muted-foreground text-xs">
        The audit holds what came into and left a bag or purse. Moving things between containers and
        attuning are not logged. A change you make through Play as counts as the player’s.
      </p>
    </div>
  )
}
