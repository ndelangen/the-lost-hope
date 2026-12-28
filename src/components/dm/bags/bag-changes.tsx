import { ArrowRight, ChevronDown, Coins, Undo2, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { Button } from '#/components/ui/button'
import type { BagFace, ItemLook } from '#/lib/dm-bag-looks'
import type { ChangeBulk, ChangeList, ChangeRow } from '#/lib/dm-bags'
import { cn } from '#/lib/utils'

import { Face, ItemPicture } from './bag-parts'

/** How the list shows who and what a change is about: the bags' faces and the items' pictures. */
export type ChangeLooks = {
  faces: readonly BagFace[]
  look: (item: string) => ItemLook
  /** The link to an item's own page, where it has one. */
  page: (item: string) => ReactNode
}

/** A step the DM asked to take back that the bags no longer allow as it was logged. */
export type TakeBackAsk = {
  /** The row it is about. */
  row: string
  /** What is missing, and where a choice had to be made. */
  notes: readonly string[]
  /** Something of it can still be taken back. */
  can: boolean
}

export type ChangeActions = {
  onTakeBack: (row: string) => void
  /** Takes back what can still be taken back, after the notes were read. */
  onConfirm: (row: string) => void
  onLeave: () => void
}

const TONE = {
  in: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
  out: 'border-red-500/50 bg-red-500/10 text-red-800 dark:text-red-300',
  moved: 'border-border bg-muted/60',
} as const

const chip = 'rounded-md border px-1.5 py-0.5 text-xs font-semibold tabular-nums'

/**
 * What changed in the bags over a period, newest first: one row for each thing that came or went,
 * each to take back on its own. It lists what players did, or everything, and narrows to one bag.
 */
export function BagChanges({
  list,
  looks,
  counts,
  filters,
  ask,
  onFilter,
  onShowItem,
  actions,
  wider,
}: {
  list: ChangeList
  looks: ChangeLooks
  /** How many rows each bag has in the period, whichever bag is picked. */
  counts: ReadonlyMap<string, number>
  filters: {
    owner?: string
    /** The DM's own changes are listed with the players'. */
    everything: boolean
    /** The item the list is narrowed to, by name. */
    item?: string
  }
  ask: TakeBackAsk | undefined
  /** Changes the filters it names; `undefined` clears one. */
  onFilter: (patch: { owner?: string | undefined; dm?: true | undefined; item?: undefined }) => void
  /** Shows an item in its bag. */
  onShowItem: (owner: string, name: string) => void
  actions: ChangeActions
  /** Widens the list to everything recorded, where it shows one period. */
  wider?: () => void
}) {
  const empty = list.entries.length === 0
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <nav aria-label="Whose bag" className="flex flex-wrap gap-1.5">
          {/* The holding area is nobody's bag to narrow the list to. */}
          {[undefined, ...looks.faces.filter((face) => !face.holding)].map((face) => {
            const owner = face?.owner
            const count = owner ? counts.get(owner) : undefined
            return (
              <button
                key={owner ?? ''}
                type="button"
                aria-pressed={filters.owner === owner}
                onClick={() => onFilter({ owner })}
                className={cn(
                  'hover:bg-accent flex h-10 cursor-pointer items-center gap-1.5 rounded-full py-1 pr-3 pl-1.5 text-sm font-semibold',
                  filters.owner === owner ? 'bg-accent' : 'text-muted-foreground',
                )}
              >
                {face ? <Face face={face} className="size-7" /> : null}
                {face?.name ?? 'Everyone'}
                {count ? (
                  <span className="bg-muted rounded-full px-1.5 text-xs tabular-nums">{count}</span>
                ) : null}
              </button>
            )
          })}
        </nav>
        {filters.item ? (
          <Button
            size="sm"
            aria-label={`Only ${filters.item}. Show every item again`}
            onClick={() => onFilter({ item: undefined })}
          >
            Only {filters.item} <X aria-hidden className="size-3.5" />
          </Button>
        ) : null}
        <label className="text-muted-foreground ml-auto flex h-8 cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={filters.everything}
            onChange={(event) => onFilter({ dm: event.target.checked || undefined })}
          />
          DM activity
        </label>
      </div>

      {empty ? (
        <p className="text-muted-foreground text-sm">
          {filters.everything
            ? 'Nothing changed here in this period.'
            : 'No player changed anything here in this period.'}
        </p>
      ) : (
        <ul className="divide-border border-border grid divide-y border-y">
          {list.entries.map((entry) =>
            entry.kind === 'row' ? (
              <Row
                key={entry.row.id}
                row={entry.row}
                ask={ask?.row === entry.row.id ? ask : undefined}
                looks={looks}
                onShowItem={onShowItem}
                actions={actions}
              />
            ) : (
              <Bulk
                key={entry.bulk.id}
                bulk={entry.bulk}
                ask={ask}
                looks={looks}
                onShowItem={onShowItem}
                actions={actions}
              />
            ),
          )}
        </ul>
      )}
      <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        {list.undone ? (
          <p>
            {list.undone} of your own changes that you undid again{' '}
            {list.undone === 1 ? 'is' : 'are'} left out.
          </p>
        ) : null}
        {wider ? (
          <Button size="sm" variant="ghost" onClick={wider}>
            Show everything recorded
          </Button>
        ) : null}
      </div>
      <p className="text-muted-foreground text-xs">
        Listed is what came into and left a bag or purse. Moving things between containers and
        attuning are not logged. A change you make through Play as counts as the player’s.
      </p>
    </div>
  )
}

/** One thing that came or went, with the button that takes it back. */
function Row({
  row,
  ask,
  looks,
  nested,
  onShowItem,
  actions,
}: {
  row: ChangeRow
  ask: TakeBackAsk | undefined
  looks: ChangeLooks
  /** It is one of a folded change's rows, which says when and whose once. */
  nested?: boolean
  onShowItem: (owner: string, name: string) => void
  actions: ChangeActions
}) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)] gap-1.5 py-1.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {nested ? null : (
          <>
            <span className="text-muted-foreground w-28 shrink-0 text-xs tabular-nums">
              {row.when}
            </span>
            <span
              className={cn(
                'flex w-52 shrink-0 items-center gap-1.5 text-sm',
                row.byPlayer ? 'font-semibold' : 'text-muted-foreground',
              )}
            >
              <Whose bags={row.bags} faces={looks.faces} />
              {row.whose}
              {row.who === 'Player' ? null : (
                <span className="text-xs font-normal"> · {row.who}</span>
              )}
            </span>
          </>
        )}
        {row.item ? (
          <span className={cn('size-9 shrink-0 rounded-md', row.takenBack && 'opacity-50')}>
            <ItemPicture look={looks.look(row.item)} name={row.name ?? ''} />
          </span>
        ) : (
          <span className="text-muted-foreground flex size-9 items-center justify-center">
            <Coins aria-hidden className="size-5" />
          </span>
        )}
        {row.name ? (
          <button
            type="button"
            className={cn(
              chip,
              TONE[row.tone],
              'cursor-pointer hover:underline',
              row.takenBack && 'opacity-60',
            )}
            title={`Show ${row.name} in its bag`}
            onClick={() => onShowItem(row.owner, row.name!)}
          >
            {row.text}
          </button>
        ) : (
          <span className={cn(chip, TONE[row.tone], row.takenBack && 'opacity-60')}>
            {row.text}
          </span>
        )}
        {row.item ? <span className="text-xs">{looks.page(row.item)}</span> : null}
        <span className="ml-auto">
          {row.takenBack ? (
            <span className="text-muted-foreground px-1.5 text-xs">Taken back</span>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 gap-1 px-1.5"
              aria-label={`Take back ${row.text}, ${row.whose}, ${row.when}`}
              onClick={() => actions.onTakeBack(row.id)}
            >
              <Undo2 aria-hidden className="size-3.5" /> Take back
            </Button>
          )}
        </span>
      </div>
      {ask ? (
        <div
          role="alert"
          className="grid gap-1.5 rounded-lg border border-amber-500/60 bg-amber-500/10 p-2 text-sm"
        >
          <p className="font-semibold">
            {ask.can
              ? 'This can’t be taken back exactly as it was logged.'
              : 'Nothing of this is left to take back.'}
          </p>
          <ul className="grid list-disc gap-0.5 pl-5">
            {ask.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-1.5">
            {ask.can ? (
              <Button size="sm" variant="primary" onClick={() => actions.onConfirm(row.id)}>
                Take back what can be
              </Button>
            ) : null}
            <Button size="sm" onClick={actions.onLeave}>
              {ask.can ? 'Leave it' : 'Close'}
            </Button>
          </div>
        </div>
      ) : null}
    </li>
  )
}

/** A change of many things at once as one line, which opens into its rows. */
function Bulk({
  bulk,
  ask,
  looks,
  onShowItem,
  actions,
}: {
  bulk: ChangeBulk
  ask: TakeBackAsk | undefined
  looks: ChangeLooks
  onShowItem: (owner: string, name: string) => void
  actions: ChangeActions
}) {
  const [open, setOpen] = useState(false)
  const left = bulk.rows.filter((row) => !row.takenBack).length
  return (
    <li className="grid grid-cols-[minmax(0,1fr)] py-1.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="text-muted-foreground hover:text-foreground flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 text-left"
      >
        <span className="w-28 shrink-0 text-xs tabular-nums">{bulk.when}</span>
        <span className="flex w-52 shrink-0 items-center gap-1.5 text-sm">
          <Whose bags={bulk.bags} faces={looks.faces} />
          {bulk.whose}
          {bulk.who === 'Player' ? null : <span className="text-xs"> · {bulk.who}</span>}
        </span>
        <span className="text-sm">
          {bulk.first
            ? `What the bag held when recording began: ${bulk.rows.length} things`
            : `${bulk.rows.length} things at once`}
          {left < bulk.rows.length ? `, ${bulk.rows.length - left} taken back` : ''}
        </span>
        <ChevronDown
          aria-hidden
          className={cn('ml-auto size-4 transition-transform', open && 'rotate-180')}
        />
      </button>
      {open ? (
        <ul className="divide-border border-border mt-1.5 ml-2 grid divide-y border-l pl-3">
          {bulk.rows.map((row) => (
            <Row
              key={row.id}
              row={row}
              nested
              ask={ask?.row === row.id ? ask : undefined}
              looks={looks}
              onShowItem={onShowItem}
              actions={actions}
            />
          ))}
        </ul>
      ) : null}
    </li>
  )
}

/** The faces of the bags a change touched: one, or giver, an arrow and taker. */
function Whose({ bags, faces }: { bags: readonly string[]; faces: readonly BagFace[] }) {
  return bags.map((owner, index) => {
    const face = faces.find((candidate) => candidate.owner === owner)
    return (
      <span key={owner} className="flex shrink-0 items-center gap-1">
        {index ? <ArrowRight aria-hidden className="size-3.5" /> : null}
        {face ? <Face face={{ ...face, name: '' }} className="size-7" /> : null}
      </span>
    )
  })
}
