import { useMutation, useQuery } from 'convex/react'
import { Undo2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { BagAudit } from '#/components/dm/bags/bag-audit'
import {
  BagBoard,
  type BoardActions,
  type BoardSlot,
  type OpenRow,
} from '#/components/dm/bags/bag-board'
import type { LineView, TakeBackAsk } from '#/components/dm/bags/change-line'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Select } from '#/components/ui/select'
import {
  bagPeriods,
  dayText,
  filterLines,
  linesByPeriod,
  logLines,
  netChanges,
  periodOf,
  recordedSince,
  takeBack,
  unrecordedPart,
  whenText,
  type BagWrite,
  type LogLine,
} from '#/lib/bag-log'
import {
  addToBag,
  attuneInBag,
  auditRow,
  boardColumn,
  changeCoins,
  handCoins,
  handItem,
  holdersOf,
  itemFactsOf,
  linesOfItem,
  linesOfPurse,
  moveInBag,
  newContainerId,
  placesFor,
  refusalOf,
  removeFromBag,
  setCount,
  undoOf,
  type Deed,
  type Holder,
} from '#/lib/dm-bags'
import { fetchPlayFile, PLAY_CATALOGUE_PATH, type PlayCatalogue } from '#/lib/play-pack'
import { campaignPickablePcs } from '#/lib/play-pickable'
import { ON_YOU } from '#/lib/player-sheet'
import {
  CATALOGUE_TYPE_LABELS,
  searchCatalogue,
  type CatalogueEntry,
} from '#/lib/player-sheet-catalogue'
import { cn } from '#/lib/utils'

import { api } from '../../../convex/_generated/api'
import { LiveStoreProvider } from './live-store-provider'

const PCS = campaignPickablePcs()
const NAMES = Object.fromEntries(PCS.map((pc) => [pc.key, pc.name]))
const firstName = (name: string) => name.split(' ')[0] ?? name

/** What the bags page keeps in its URL. */
export type BagsSearch = {
  /** The log instead of the board. */
  view?: 'log'
  /** The period whose changes are marked and listed; the newest when absent. */
  period?: string
  /** The PC on show where one fits, and the one the log is narrowed to. */
  pc?: string
  /** The board shows only what the period changed. */
  changed?: boolean
  /** Part of an item's name, to find it in every bag. */
  find?: string
  /** The log narrowed to changes the DM or a player's sheet made. */
  by?: 'dm' | 'player'
  /** The log narrowed to one item, by its id. */
  item?: string
}

type Props = {
  search: BagsSearch
  /** Changes the parts of the URL it names; `undefined` clears one. */
  onSearch: (patch: { [Key in keyof BagsSearch]: BagsSearch[Key] | undefined }) => void
  /** The campaign's sessions, for the periods. */
  sessions: readonly { number: number; date: Date }[]
}

/**
 * The DM's bags page: every PC's bag and purse on one board to edit, and the log of what changed
 * them, over the same period. Every edit can be undone, and a logged change taken back.
 */
export function BagsScreen(props: Props) {
  return (
    <LiveStoreProvider>
      <Bags {...props} />
    </LiveStoreProvider>
  )
}

type Done = { writes: BagWrite[]; said: string; logged: (string | null)[] }

function Bags({ search, onSearch, sessions }: Props) {
  const sheets = useQuery(api.sheets.all)
  const entries = useQuery(api.sheets.bagLog, { since: 0 })
  const send = useMutation(api.sheets.changeSeveral)
  const [catalogue, setCatalogue] = useState<PlayCatalogue>()
  const [now] = useState(() => Date.now())
  const [open, setOpen] = useState<OpenRow>()
  const [said, setSaid] = useState<{ text: string; refused?: boolean }>()
  const [done, setDone] = useState<readonly Done[]>([])
  const [ask, setAsk] = useState<TakeBackAsk & { line: string }>()
  useEffect(() => {
    void fetchPlayFile<PlayCatalogue>(PLAY_CATALOGUE_PATH).then(setCatalogue)
  }, [])

  const facts = useMemo(() => itemFactsOf(catalogue), [catalogue])
  const periods = useMemo(() => bagPeriods(sessions, now), [sessions, now])
  const period = periodOf(periods, search.period)
  const lines = useMemo(() => logLines(entries ?? []), [entries])
  const nets = useMemo(() => netChanges(entries ?? [], period), [entries, period])

  if (!sheets || !entries || !catalogue)
    return <p className="text-muted-foreground text-sm">Connecting to the sheets…</p>

  const holder = (pc: string): Holder | undefined => {
    const sheet = sheets.find((candidate) => candidate.pc === pc)
    return sheet && { pc, name: NAMES[pc] ?? pc, inventory: sheet.inventory, coins: sheet.coins }
  }
  const filter = { find: search.find, changedOnly: search.changed }
  const slots: BoardSlot[] = PCS.map((pc) => {
    const held = holder(pc.key)
    return held
      ? boardColumn(pc, held, facts, nets.get(pc.key), filter)
      : { pc: pc.key, name: pc.name, ...(pc.avatar ? { avatar: pc.avatar } : {}), missing: true }
  })
  const columns = slots.flatMap((slot) => ('missing' in slot ? [] : [slot]))
  const shownPc = PCS.some((pc) => pc.key === search.pc) ? search.pc! : (PCS[0]?.key ?? '')

  // --- Writing ---------------------------------------------------------------------------------

  const write = (writes: readonly BagWrite[], text: string, undoable: boolean) => {
    const refusal = refusalOf(writes, sheets)
    if (refusal) return setSaid({ text: refusal, refused: true })
    send({
      writes: writes.map(({ pc, change, other, undoes }) => ({
        pc,
        changes: [change],
        ...(other ? { other } : {}),
        ...(undoes ? { undoes } : {}),
      })),
      source: 'dm',
    })
      .then((logged) => {
        setSaid({ text })
        setDone((before) =>
          undoable ? [...before, { writes: [...writes], said: text, logged }] : before.slice(0, -1),
        )
      })
      .catch(() =>
        setSaid({ text: 'That didn’t save. Nothing was changed. Try it again.', refused: true }),
      )
  }
  const act = (deed: Deed | undefined) => {
    if (!deed) return
    if ('refused' in deed) return setSaid({ text: deed.refused, refused: true })
    write(deed.writes, deed.said, true)
  }
  const undo = () => {
    const last = done.at(-1)
    if (last) write(undoOf(last.writes, last.logged), `Undone: ${last.said}`, false)
  }
  const on = (pc: string, deedOf: (held: Holder) => Deed | undefined) => {
    const held = holder(pc)
    if (held) act(deedOf(held))
  }
  const kindOf = (pc: string, id: string) => {
    const entry = holder(pc)?.inventory.find((candidate) => candidate.id === id)
    return facts(entry ? `${entry.item.ref}:${entry.item.key}` : id)
  }

  const takeLineBack = (id: string, confirmed: boolean) => {
    const line = lines.find((candidate) => candidate.id === id)
    if (!line) return
    const bags = Object.fromEntries(
      PCS.flatMap((pc) => {
        const held = holder(pc.key)
        return held ? [[pc.key, { ...held, name: firstName(held.name) }]] : []
      }),
    )
    const plan = takeBack(line, bags, facts, newContainerId)
    if (plan.writes.length === 0)
      return setAsk({
        line: id,
        can: false,
        notes: plan.notes.length ? plan.notes : ['The bags already hold what this would put back.'],
      })
    if (plan.notes.length && !confirmed) return setAsk({ line: id, can: true, notes: plan.notes })
    setAsk(undefined)
    const row = auditRow(line, NAMES, facts)
    write(
      plan.writes,
      `Took back ${row.steps.map((step) => step.text).join(', ')} (${row.whose}, ${row.when}).`,
      true,
    )
  }

  const view = (line: LogLine): LineView => ({
    ...auditRow(line, NAMES, facts),
    ...(ask?.line === line.id ? { ask: { notes: ask.notes, can: ask.can } } : {}),
  })
  const lineActions = {
    onTakeBack: (line: string) => takeLineBack(line, false),
    onConfirm: (line: string) => takeLineBack(line, true),
    onLeave: () => setAsk(undefined),
  }

  // --- The board -------------------------------------------------------------------------------

  const actions: BoardActions = {
    ...lineActions,
    onOpen: (next) => {
      setAsk(undefined)
      setOpen(next)
    },
    onPickPc: (pc) => onSearch({ pc }),
    onAdd: (pc, item) =>
      on(pc, (held) => addToBag(held, item, facts(item), ON_YOU, newContainerId)),
    onCoins: (pc, coin, typed) => on(pc, (held) => changeCoins(held, coin, typed)),
    onHandCoins: (pc, to, coin, typed) =>
      on(pc, (held) => {
        const taker = holder(to)
        return taker && handCoins(held, taker, coin, typed)
      }),
    onCount: (pc, id, count) => on(pc, (held) => setCount(held, id, count, kindOf(pc, id))),
    onRemove: (pc, id, contents) =>
      on(pc, (held) => removeFromBag(held, id, kindOf(pc, id), contents)),
    onMove: (pc, id, place) =>
      on(pc, (held) => {
        const column = columns.find((candidate) => candidate.pc === pc)
        const to = column?.places.find((candidate) => candidate.id === place)
        return to && moveInBag(held, id, to, kindOf(pc, id))
      }),
    onAttune: (pc, id, attuned) => on(pc, (held) => attuneInBag(held, id, attuned, kindOf(pc, id))),
    onHand: (pc, id, to, count) =>
      on(pc, (held) => {
        const taker = holder(to)
        return taker && handItem(held, taker, id, count, kindOf(pc, id))
      }),
    onHistory: (pc, item) => onSearch({ view: 'log', pc, item, by: undefined }),
    onDropRow: (from, to) => {
      if (from.pc === to.pc) return actions.onMove(from.pc, from.id, to.place)
      const entry = holder(from.pc)?.inventory.find((candidate) => candidate.id === from.id)
      if (entry) actions.onHand(from.pc, from.id, to.pc, entry.count)
    },
  }

  const openHolder = open && holder(open.pc)
  const openColumn = open && columns.find((column) => column.pc === open.pc)
  const detail =
    open && openHolder && openColumn
      ? open.id === 'purse'
        ? { changes: linesOfPurse(lines, period, open.pc).map(view), places: [] }
        : open.id.startsWith('gone:')
          ? {
              changes: linesOfItem(lines, period, open.pc, open.id.slice(5)).map(view),
              places: [],
            }
          : {
              changes: linesOfItem(lines, period, open.pc, itemIdOf(openHolder, open.id) ?? '').map(
                view,
              ),
              places: placesFor(openHolder, openColumn, open.id),
            }
      : undefined

  // --- The log ---------------------------------------------------------------------------------

  const shownLines = filterLines(lines, {
    ...(period.kind === 'all' ? {} : { period }),
    ...(search.pc ? { pc: search.pc } : {}),
    ...(search.by ? { by: search.by } : {}),
    ...(search.item ? { item: search.item } : {}),
  })
  const groups =
    period.kind === 'all'
      ? linesByPeriod(shownLines, periods).map((group) => ({
          label: group.period.label,
          lines: group.lines.map(view),
        }))
      : shownLines.length
        ? [{ label: period.label, lines: shownLines.map(view) }]
        : []

  const since = recordedSince(entries)
  const missing = unrecordedPart(period, since)
  const search8 = (query: string) =>
    searchCatalogue(catalogue as readonly CatalogueEntry[], query)
      .slice(0, 8)
      .map((hit) => ({ id: hit.id, name: hit.name, type: CATALOGUE_TYPE_LABELS[hit.type] }))
  const holders = search.find?.trim() ? holdersOf(columns, search.find) : []
  const logView = search.view === 'log'

  return (
    <div className="@container grid grid-cols-[minmax(0,1fr)] gap-3 pb-24">
      <div className="flex flex-wrap items-end gap-2">
        <fieldset
          aria-label="View"
          className="border-border bg-muted/40 flex h-9 items-center gap-1 rounded-lg border p-1"
        >
          {(['board', 'log'] as const).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={logView === (name === 'log')}
              onClick={() => onSearch({ view: name === 'log' ? 'log' : undefined })}
              className={cn(
                'h-7 cursor-pointer rounded-md px-3 text-sm font-medium',
                logView === (name === 'log')
                  ? 'bg-background border-border/50 border shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {name === 'board' ? 'Board' : `Audit${lines.length ? ` (${shownLines.length})` : ''}`}
            </button>
          ))}
        </fieldset>
        <div className="grid min-w-0 gap-0.5 text-xs font-semibold">
          <span aria-hidden>Changes in</span>
          <Select
            aria-label="Changes in"
            value={period.key}
            className="h-9"
            containerClassName="w-64 max-w-full"
            onChange={(event) =>
              onSearch({
                period: event.target.value === periods[0]?.key ? undefined : event.target.value,
              })
            }
          >
            {periods.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
        {logView ? null : (
          <>
            <div className="grid gap-0.5 text-xs font-semibold">
              <span aria-hidden>Find an item in every bag</span>
              <Input
                type="search"
                aria-label="Find an item in every bag"
                placeholder="Rope, potion…"
                value={search.find ?? ''}
                onChange={(event) => onSearch({ find: event.target.value || undefined })}
                className="w-48"
              />
            </div>
            <label className="border-border flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-sm font-medium">
              <input
                type="checkbox"
                checked={Boolean(search.changed)}
                onChange={(event) => onSearch({ changed: event.target.checked || undefined })}
              />
              Only what changed
            </label>
          </>
        )}
      </div>

      <p className="text-muted-foreground text-sm">
        {period.kind === 'all'
          ? `Everything since ${whenText(since)}, when bags were first recorded.`
          : `${whenText(period.start)} to ${period.end ? whenText(period.end) : 'now'}.`}{' '}
        {logView
          ? null
          : period.end
            ? 'The board shows the bags as they are now. The marks say what that period changed.'
            : 'A solid mark is a change from the player’s own sheet. A dashed one is yours.'}
      </p>
      {missing === 'none' ? null : (
        <p
          role="note"
          className="rounded-lg border border-amber-500/60 bg-amber-500/10 p-2 text-sm"
        >
          {missing === 'all'
            ? `Nothing was recorded in this period. Bags are on record from ${whenText(since)}.`
            : `This period starts before bags were recorded. Changes before ${whenText(since)} are not here, so a bag can differ from ${dayText(period.start)} in ways this page can’t show.`}
        </p>
      )}

      {logView ? (
        <BagAudit
          groups={groups}
          pcs={PCS.map((pc) => ({ pc: pc.key, name: firstName(pc.name) }))}
          filters={{
            ...(search.pc ? { pc: search.pc } : {}),
            ...(search.by ? { by: search.by } : {}),
            ...(search.item ? { item: facts(search.item).name } : {}),
          }}
          onFilter={onSearch}
          onShowItem={(pc, name) =>
            onSearch({ view: undefined, pc, find: name, changed: undefined, item: undefined })
          }
          actions={lineActions}
          {...(period.kind === 'all' ? {} : { wider: () => onSearch({ period: 'all' }) })}
        />
      ) : (
        <>
          {holders.length ? (
            <p className="text-sm" aria-live="polite">
              <span className="text-muted-foreground">Has it: </span>
              {holders.map((held, index) => (
                <span key={held.pc}>
                  {index ? ', ' : ''}
                  <button
                    type="button"
                    className="cursor-pointer font-semibold underline-offset-2 hover:underline"
                    onClick={() => onSearch({ pc: held.pc })}
                  >
                    {firstName(held.name)} ×{held.count}
                  </button>
                </span>
              ))}
            </p>
          ) : search.find?.trim() ? (
            <p className="text-muted-foreground text-sm" aria-live="polite">
              Nobody has an item with “{search.find.trim()}” in its name.
            </p>
          ) : null}
          <BagBoard
            slots={slots}
            shownPc={shownPc}
            open={open}
            detail={detail}
            search={search8}
            actions={actions}
            filtering={Boolean(search.find?.trim()) || Boolean(search.changed)}
          />
          <p className="text-muted-foreground text-xs">
            Drag an item onto a container to move it, or onto another character to hand it over.
            Every row also opens the same actions as buttons. A new item lands on the character.
          </p>
        </>
      )}

      {said ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-20 z-40 flex justify-center px-3">
          <output
            className={cn(
              'bg-card pointer-events-auto flex max-w-xl items-center gap-2 rounded-xl border-2 px-3 py-2 text-sm shadow-lg',
              said.refused ? 'border-red-500/70' : 'border-border',
            )}
          >
            <span>{said.text}</span>
            {done.length && !said.refused ? (
              <Button size="sm" onClick={undo}>
                <Undo2 aria-hidden className="size-3.5" /> Undo
              </Button>
            ) : null}
            <Button
              size="sm"
              variant="ghost"
              aria-label="Close this message"
              onClick={() => setSaid(undefined)}
            >
              Close
            </Button>
          </output>
        </div>
      ) : null}
    </div>
  )
}

const itemIdOf = (held: Holder, id: string) => {
  const entry = held.inventory.find((candidate) => candidate.id === id)
  return entry && `${entry.item.ref}:${entry.item.key}`
}
