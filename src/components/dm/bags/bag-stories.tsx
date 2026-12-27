import { Link } from '@tanstack/react-router'
import { useState, type ReactNode } from 'react'

import { Button } from '#/components/ui/button'
import { Select } from '#/components/ui/select'

export type StoryRow = {
  id: string
  name: string
  /** The item's picture or icon. */
  picture?: ReactNode
  /** The item's DM page. */
  slug?: string
  /** Who has it now, in words or links. */
  where?: ReactNode
  /** The first and last time it turned up. */
  seen: ReactNode
  /** What the records say about it. */
  notes?: ReactNode
}

export type StoryGroup = { label: string; rows: readonly StoryRow[] }

/**
 * Every item the party has come across, in groups by who has it now. Any of them can be put in a
 * character's bag from here.
 */
export function BagStories({
  groups,
  owners,
  onAdd,
}: {
  groups: readonly StoryGroup[]
  owners: readonly { owner: string; name: string }[]
  onAdd: (owner: string, item: string) => void
}) {
  return (
    <div className="grid gap-4">
      {groups.map((group) =>
        group.rows.length ? (
          <section key={group.label} aria-label={group.label} className="grid gap-1">
            <h2 className="text-muted-foreground flex items-baseline justify-between text-xs font-semibold tracking-wider uppercase">
              {group.label}
              <span className="tabular-nums">{group.rows.length}</span>
            </h2>
            <ul className="border-border bg-card divide-border grid divide-y rounded-2xl border-2 px-3">
              {group.rows.map((row) => (
                <StoryLine
                  key={row.id}
                  row={row}
                  owners={owners}
                  onAdd={(owner) => onAdd(owner, row.id)}
                />
              ))}
            </ul>
          </section>
        ) : null,
      )}
      {groups.every((group) => group.rows.length === 0) ? (
        <p className="border-border text-muted-foreground rounded-2xl border-2 border-dashed p-4 text-sm">
          No item the party has come across matches.
        </p>
      ) : null}
    </div>
  )
}

function StoryLine({
  row,
  owners,
  onAdd,
}: {
  row: StoryRow
  owners: readonly { owner: string; name: string }[]
  onAdd: (owner: string) => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <li className="grid gap-2 py-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {row.picture}
        <div className="min-w-0 flex-1 basis-48">
          <h3 className="text-sm font-semibold">
            {row.slug ? (
              <Link
                to="/dm/items/$slug"
                params={{ slug: row.slug }}
                className="underline-offset-2 hover:underline"
              >
                {row.name}
              </Link>
            ) : (
              row.name
            )}
          </h3>
          <div className="text-muted-foreground text-xs">{row.seen}</div>
        </div>
        {row.where ? <div className="text-sm">{row.where}</div> : null}
        <Button
          size="sm"
          variant="ghost"
          aria-expanded={open}
          aria-label={`More about ${row.name}`}
          onClick={() => setOpen(!open)}
        >
          {open ? 'Less' : 'More'}
        </Button>
      </div>
      {open ? (
        <div className="grid gap-2 pb-1">
          {row.notes ?? (
            <p className="text-muted-foreground text-sm">The records say no more about it.</p>
          )}
          <Select
            aria-label={`Put ${row.name} in a bag`}
            value=""
            className="h-9"
            containerClassName="w-52"
            onChange={(event) => event.target.value && onAdd(event.target.value)}
          >
            <option value="">Put it in a bag…</option>
            {owners.map(({ owner, name }) => (
              <option key={owner} value={owner}>
                {name}
              </option>
            ))}
          </Select>
        </div>
      ) : null}
    </li>
  )
}
