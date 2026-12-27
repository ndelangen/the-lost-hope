import { Backpack, ChevronDown, History, Link2, Minus, Plus, Trash2 } from 'lucide-react'
import { useState, type DragEvent, type ReactNode } from 'react'

import { Avatar } from '#/components/ui/avatar'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Select } from '#/components/ui/select'
import { isShip } from '#/lib/bag-owners'
import type { BoardColumn, BoardGroup, BoardRow } from '#/lib/dm-bags'
import { COIN_NAMES, COINS, type Coin } from '#/lib/player-sheet'
import { cn } from '#/lib/utils'

import { ChangeLine, MarkChip, markTitle, type LineActions, type LineView } from './change-line'

/** What is open in a column: an entry by its id, `gone:<item>` for one that left, or `purse`. */
export type OpenRow = { owner: string; id: string }

/** What the open row needs beyond its own row: its changes in the period, and where it can go. */
export type OpenDetail = {
  changes: readonly LineView[]
  places: readonly { id: string; name: string }[]
}

/** A PC on the board: their bag, or only who they are while they have no sheet. */
export type BoardSlot =
  | BoardColumn
  | { owner: string; name: string; short: string; avatar?: string; missing: true }

export type BoardActions = LineActions & {
  onOpen: (open: OpenRow | undefined) => void
  onAdd: (owner: string, item: string) => void
  onCoins: (owner: string, coin: Coin, typed: string) => void
  onHandCoins: (owner: string, to: string, coin: Coin, typed: string) => void
  onCount: (owner: string, id: string, count: number) => void
  onRemove: (owner: string, id: string, contents: 'remove' | 'keep') => void
  onMove: (owner: string, id: string, place: string) => void
  onAttune: (owner: string, id: string, attuned: boolean) => void
  onHand: (owner: string, id: string, to: string, count: number) => void
  /** Opens the log on one PC's changes to an item, or to anything. */
  onHistory: (owner: string, item?: string) => void
  /** A row dragged onto a place: a container of the same PC, or another PC. */
  onDropRow: (from: OpenRow, to: { owner: string; place: string }) => void
  onPickOwner: (owner: string) => void
}

type Hit = { id: string; name: string; type: string }

const label = 'text-muted-foreground text-xs font-semibold tracking-wider uppercase'
const DRAG_TYPE = 'application/x-bag-row'

/**
 * Every PC's bag and purse side by side, each editable in place. Where the board is too narrow
 * for columns it shows one PC, picked from the row of names above it.
 */
export function BagBoard({
  slots,
  shownOwner,
  open,
  detail,
  search,
  actions,
  filtering,
}: {
  slots: readonly BoardSlot[]
  /** The PC on show where only one fits. */
  shownOwner: string
  open: OpenRow | undefined
  detail: OpenDetail | undefined
  /** Items matching what the DM typed; undefined while the item list loads. */
  search: ((query: string) => readonly Hit[]) | undefined
  actions: BoardActions
  /** A filter is on, so an empty column is not an empty bag. */
  filtering: boolean
}) {
  const others = slots.flatMap((slot) =>
    'missing' in slot ? [] : [{ owner: slot.owner, name: slot.short }],
  )
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <nav aria-label="Whose bag" className="flex flex-wrap gap-1.5 @2xl:hidden">
        {slots.map((slot) => (
          <button
            key={slot.owner}
            type="button"
            aria-pressed={slot.owner === shownOwner}
            onClick={() => actions.onPickOwner(slot.owner)}
            className={cn(
              'flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1.5 text-sm font-semibold',
              slot.owner === shownOwner
                ? 'border-primary bg-primary/10'
                : 'border-border text-muted-foreground',
            )}
          >
            {slot.avatar ? (
              <Avatar src={slot.avatar} sizes="24px" maxWidth={64} className="size-6" />
            ) : null}
            {slot.short}
            {'missing' in slot || slot.byPlayer === 0 ? null : (
              <span className="rounded-full bg-amber-500/25 px-1.5 text-xs tabular-nums">
                <span className="sr-only">changes from the player’s sheet: </span>
                {slot.byPlayer}
              </span>
            )}
          </button>
        ))}
      </nav>
      <ul className="grid items-start gap-3 @2xl:grid-cols-[repeat(auto-fit,minmax(13.25rem,1fr))]">
        {slots.map((slot) => (
          <li
            key={slot.owner}
            className={cn(
              'min-w-0',
              slot.owner !== shownOwner && 'hidden @2xl:block',
              // A ship is a band above the bags, so it is in sight and near enough to drag onto.
              isShip(slot.owner) && '@2xl:order-first @2xl:col-span-full',
            )}
          >
            {'missing' in slot ? (
              <section className="border-border rounded-2xl border-2 border-dashed p-3">
                <ColumnHead name={slot.name} avatar={slot.avatar} />
                <p className="text-muted-foreground mt-2 text-sm">
                  No sheet yet. It starts when the player first opens it.
                </p>
              </section>
            ) : (
              <Column
                column={slot}
                open={open?.owner === slot.owner ? open.id : undefined}
                detail={open?.owner === slot.owner ? detail : undefined}
                others={others.filter((other) => other.owner !== slot.owner)}
                search={search}
                actions={actions}
                filtering={filtering}
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

function ColumnHead({
  name,
  avatar,
  children,
}: {
  name: string
  avatar?: string
  children?: ReactNode
}) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      {avatar ? <Avatar src={avatar} sizes="32px" maxWidth={64} className="size-8" /> : null}
      <div className="min-w-0 flex-1">
        <h2 className="truncate leading-tight font-semibold">{name}</h2>
        {children}
      </div>
    </div>
  )
}

type Other = { owner: string; name: string }

function Column({
  column,
  open,
  detail,
  others,
  search,
  actions,
  filtering,
}: {
  column: BoardColumn
  open: string | undefined
  detail: OpenDetail | undefined
  others: readonly Other[]
  search: ((query: string) => readonly Hit[]) | undefined
  actions: BoardActions
  filtering: boolean
}) {
  const { owner } = column
  const who = column.short
  const [over, setOver] = useState<string>()
  const toggle = (id: string) => actions.onOpen(open === id ? undefined : { owner, id })
  const drop = (place: string) => ({
    onDragOver: (event: DragEvent) => {
      if (!event.dataTransfer.types.includes(DRAG_TYPE)) return
      event.preventDefault()
      setOver(place)
    },
    onDragLeave: () => setOver(undefined),
    onDrop: (event: DragEvent) => {
      const data = event.dataTransfer.getData(DRAG_TYPE)
      setOver(undefined)
      if (!data) return
      event.preventDefault()
      actions.onDropRow(JSON.parse(data) as OpenRow, { owner, place })
    },
  })
  const editor = (row: BoardRow) =>
    open === row.id && detail ? (
      <RowEditor
        owner={owner}
        who={who}
        row={row}
        detail={detail}
        others={others}
        attunedCount={column.attunedCount}
        ship={column.ship}
        actions={actions}
      />
    ) : null
  const purseMarks = column.coins.filter((coin) => coin.mark)

  return (
    <section
      aria-label={column.ship ? `${column.name}’s hold` : `${column.name}’s bag`}
      className={cn(
        'border-border bg-card grid grid-cols-[minmax(0,1fr)] gap-2.5 rounded-2xl border-2 p-2.5',
        column.ship && 'items-start @2xl:grid-cols-[repeat(auto-fill,minmax(13.25rem,1fr))]',
        column.byPlayer > 0 && 'border-amber-500/50',
      )}
    >
      <ColumnHead name={column.name} avatar={column.avatar}>
        {column.changes ? (
          <button
            type="button"
            className={cn(
              'cursor-pointer text-left text-xs font-semibold underline-offset-2 hover:underline',
              column.byPlayer ? 'text-amber-800 dark:text-amber-300' : 'text-muted-foreground',
            )}
            onClick={() => actions.onHistory(owner)}
          >
            {column.changes} {column.changes === 1 ? 'change' : 'changes'},{' '}
            {column.byPlayer === 0 ? 'all yours' : `${column.byPlayer} from the player’s sheet`}
          </button>
        ) : (
          <p className="text-muted-foreground text-xs">Nothing changed in this period</p>
        )}
      </ColumnHead>

      {column.ship ? null : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-1">
          <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-x-2 gap-y-1">
            {column.coins.map(({ coin, amount }) => (
              <label key={coin} className="flex min-w-0 items-center gap-1">
                <span className={cn(label, 'w-5 shrink-0')}>{coin}</span>
                <CoinField
                  key={amount}
                  amount={amount}
                  label={`${who}’s ${COIN_NAMES[coin].toLowerCase()} pieces. Type an amount to set it, or +50 or -20 to add or take away`}
                  onCommit={(typed) => actions.onCoins(owner, coin, typed)}
                />
              </label>
            ))}
          </div>
          <button
            type="button"
            aria-expanded={open === 'purse'}
            onClick={() => toggle('purse')}
            className="text-muted-foreground hover:text-foreground flex cursor-pointer flex-wrap items-center gap-1 text-left text-xs"
          >
            <ChevronDown
              aria-hidden
              className={cn('size-3.5 transition-transform', open === 'purse' && 'rotate-180')}
            />
            {purseMarks.map(({ coin, mark }) => (
              <span key={coin} title={markTitle(mark!)} className="flex items-center gap-1">
                <span className="sr-only">{COIN_NAMES[coin]} pieces: </span>
                <span aria-hidden>{coin}</span>
                <MarkChip mark={mark!} className="px-1" />
              </span>
            ))}
            {purseMarks.length ? 'Coin changes, hand coins over' : 'Hand coins over'}
          </button>
          {open === 'purse' && detail ? (
            <Panel>
              <Changes
                lines={detail.changes}
                actions={actions}
                empty="No coin changes in this period."
              />
              {others.length ? (
                <HandCoins
                  who={who}
                  others={others.filter((other) => !isShip(other.owner))}
                  onHand={(to, coin, typed) => actions.onHandCoins(owner, to, coin, typed)}
                />
              ) : null}
            </Panel>
          ) : null}
        </div>
      )}

      <AddItem who={who} search={search} onAdd={(item) => actions.onAdd(owner, item)} />

      <div
        className={cn(
          column.ship
            ? 'space-y-2.5 @2xl:col-span-full @2xl:columns-[13rem] @2xl:gap-3'
            : 'contents',
        )}
      >
        {column.groups.map((group) => (
          <Group
            key={group.id}
            owner={owner}
            group={group}
            who={who}
            open={open}
            over={over === group.id}
            drop={drop(group.id)}
            flows={column.ship}
            onToggle={toggle}
            editor={editor}
          />
        ))}
      </div>
      {filtering && column.shown === 0 && column.gone.length === 0 ? (
        <p className="text-muted-foreground text-sm">Nothing here matches.</p>
      ) : null}

      {column.gone.length ? (
        <div className="grid gap-1">
          <h3 className={label}>No longer in the bag</h3>
          <ul className="grid grid-cols-[minmax(0,1fr)]">
            {column.gone.map((gone) => {
              const id = `gone:${gone.item}`
              return (
                <li key={id}>
                  <button
                    type="button"
                    aria-expanded={open === id}
                    onClick={() => toggle(id)}
                    title={markTitle(gone.mark)}
                    className={cn(rowButton, 'text-muted-foreground')}
                  >
                    <span className="min-w-0 flex-1 truncate line-through decoration-1">
                      {gone.name}
                    </span>
                    <MarkChip mark={gone.mark} />
                  </button>
                  {open === id && detail ? (
                    <Panel>
                      <Changes lines={detail.changes} actions={actions} empty="" />
                      <Button
                        size="sm"
                        variant="ghost"
                        className="justify-self-start"
                        onClick={() => actions.onHistory(owner, gone.item)}
                      >
                        <History aria-hidden className="size-3.5" /> All of its history
                      </Button>
                    </Panel>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}
    </section>
  )
}

/** A button whose words may run over two lines in a narrow column. */
const WRAPS = 'h-auto min-h-8 shrink justify-start py-1 text-left whitespace-normal'

const rowButton =
  'hover:bg-accent flex min-h-8 w-full cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-1 text-left text-sm'

function Panel({ children }: { children: ReactNode }) {
  return (
    <div className="border-primary/40 bg-muted/40 my-1 grid grid-cols-[minmax(0,1fr)] gap-2 rounded-lg border p-2">
      {children}
    </div>
  )
}

function Changes({
  lines,
  actions,
  empty,
}: {
  lines: readonly LineView[]
  actions: LineActions
  empty: string
}) {
  if (lines.length === 0)
    return empty ? <p className="text-muted-foreground text-xs">{empty}</p> : null
  return (
    <ul className="divide-border -my-1 grid divide-y">
      {lines.map((line) => (
        <ChangeLine key={line.id} line={line} actions={actions} />
      ))}
    </ul>
  )
}

function Group({
  owner,
  group,
  who,
  open,
  over,
  drop,
  flows,
  onToggle,
  editor,
}: {
  owner: string
  group: BoardGroup
  who: string
  open: string | undefined
  /** A dragged row hangs over it. */
  over: boolean
  drop: {
    onDragOver: (event: DragEvent) => void
    onDragLeave: () => void
    onDrop: (event: DragEvent) => void
  }
  /** Its rows run on into the next column of the page. */
  flows?: boolean
  onToggle: (id: string) => void
  editor: (row: BoardRow) => ReactNode
}) {
  const { container } = group
  return (
    <div
      {...drop}
      className={cn(
        'rounded-lg',
        !flows && 'grid grid-cols-[minmax(0,1fr)] gap-0.5',
        over && 'ring-primary ring-2',
      )}
    >
      {container ? (
        <>
          <ItemRow
            owner={owner}
            row={container}
            who={who}
            open={open === container.id}
            onToggle={onToggle}
            heading={group.inside ? `in ${group.inside}` : undefined}
          />
          {editor(container)}
        </>
      ) : (
        <h3 className={cn(label, 'px-1.5')}>{group.name}</h3>
      )}
      <ul
        className={cn(
          !flows && 'grid grid-cols-[minmax(0,1fr)]',
          container && 'border-border ml-2 border-l pl-1',
        )}
      >
        {group.rows.map((row) => (
          <li key={row.id} className="break-inside-avoid">
            <ItemRow owner={owner} row={row} who={who} open={open === row.id} onToggle={onToggle} />
            {editor(row)}
          </li>
        ))}
        {group.rows.length === 0 && container ? (
          <li className="text-muted-foreground px-1.5 py-0.5 text-xs">
            {container.holds ? 'Nothing here matches' : 'Empty'}
          </li>
        ) : null}
      </ul>
    </div>
  )
}

/** One entry of a bag: its name, how many, and what the period did to it. It opens its editor. */
function ItemRow({
  owner,
  row,
  who,
  open,
  onToggle,
  heading,
}: {
  owner: string
  row: BoardRow
  who: string
  open: boolean
  onToggle: (id: string) => void
  /** Where a container is, when it is not on the character. */
  heading?: string
}) {
  return (
    <button
      type="button"
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData(DRAG_TYPE, JSON.stringify({ owner, id: row.id }))
        event.dataTransfer.effectAllowed = 'move'
      }}
      data-row={row.id}
      aria-expanded={open}
      aria-label={`${row.name}${row.single ? '' : `, ${row.count}`}${row.attuned ? ', attuned' : ''}${row.mark ? `, ${markTitle(row.mark)}` : ''}. Edit ${who}’s ${row.name}`}
      title={row.mark ? markTitle(row.mark) : undefined}
      onClick={() => onToggle(row.id)}
      className={cn(
        rowButton,
        open && 'bg-accent',
        row.container && 'font-semibold',
        row.mark?.byPlayer && 'bg-amber-500/10',
      )}
    >
      {row.container ? (
        <Backpack aria-hidden className="text-muted-foreground size-3.5 shrink-0" />
      ) : null}
      <span className="min-w-0 flex-1 leading-tight [overflow-wrap:anywhere]">
        {row.name}
        {heading ? <span className="text-muted-foreground font-normal"> {heading}</span> : null}
      </span>
      {row.attuned ? (
        <Link2 aria-hidden className="size-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
      ) : null}
      {row.count === 1 ? null : (
        <span className="text-muted-foreground shrink-0 tabular-nums">×{row.count}</span>
      )}
      {row.mark ? <MarkChip mark={row.mark} /> : null}
    </button>
  )
}

function RowEditor({
  owner,
  who,
  row,
  detail,
  others,
  attunedCount,
  ship,
  actions,
}: {
  owner: string
  who: string
  row: BoardRow
  detail: OpenDetail
  others: readonly Other[]
  attunedCount: number
  /** The row is in a ship's hold. */
  ship: boolean
  actions: BoardActions
}) {
  const [removing, setRemoving] = useState(false)
  const [to, setTo] = useState(others[0]?.owner ?? '')
  const [some, setSome] = useState(String(row.count))
  // The stack may have shrunk since the number was typed.
  const amount = Number(some) > row.count ? String(row.count) : some
  const things = `${row.holds} ${row.holds === 1 ? 'thing' : 'things'}`
  return (
    <Panel>
      <Changes lines={detail.changes} actions={actions} empty="" />
      <div className="flex flex-wrap items-center gap-1.5">
        {row.single ? null : (
          <fieldset
            aria-label={`How many ${row.name} ${who} has`}
            className="flex items-center gap-0.5"
          >
            <Button
              size="icon"
              aria-label={`One ${row.name} less`}
              onClick={() => actions.onCount(owner, row.id, row.count - 1)}
            >
              <Minus aria-hidden className="size-4" />
            </Button>
            <NumberField
              key={row.count}
              value={row.count}
              label={`Exact number of ${row.name}`}
              onCommit={(count) => actions.onCount(owner, row.id, count)}
            />
            <Button
              size="icon"
              aria-label={`One ${row.name} more`}
              onClick={() => actions.onCount(owner, row.id, row.count + 1)}
            >
              <Plus aria-hidden className="size-4" />
            </Button>
          </fieldset>
        )}
        {row.attunes ? (
          <Button
            size="sm"
            aria-pressed={row.attuned}
            title={`${who} is attuned to ${attunedCount} of 3 items`}
            className={cn(row.attuned && 'border-teal-500/60 bg-teal-500/15')}
            onClick={() => actions.onAttune(owner, row.id, !row.attuned)}
          >
            <Link2 aria-hidden className="size-3.5" />
            {row.attuned ? 'Attuned. End it' : 'Attune'}
          </Button>
        ) : null}
        <Button
          size="sm"
          variant="ghost"
          onClick={() => actions.onHistory(owner, row.item)}
          title={`Every logged change to ${who}’s ${row.name}`}
        >
          <History aria-hidden className="size-3.5" /> History
        </Button>
        <Button
          size="sm"
          variant="danger"
          className="ml-auto"
          aria-expanded={row.holds ? removing : undefined}
          onClick={() =>
            row.holds ? setRemoving(!removing) : actions.onRemove(owner, row.id, 'remove')
          }
        >
          <Trash2 aria-hidden className="size-3.5" /> Remove
        </Button>
      </div>
      {removing && row.holds ? (
        <div className="grid gap-1.5 rounded-lg border border-red-500/40 p-2 text-sm">
          <p>
            {row.name} holds {things}.
          </p>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
            <Button
              size="sm"
              className={WRAPS}
              onClick={() => actions.onRemove(owner, row.id, 'keep')}
            >
              Remove it, keep the {things} {ship ? 'in the hold' : `on ${who}`}
            </Button>
            <Button
              size="sm"
              className={WRAPS}
              onClick={() => actions.onRemove(owner, row.id, 'remove')}
            >
              Remove it and the {things}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setRemoving(false)}>
              Leave it
            </Button>
          </div>
        </div>
      ) : null}
      {detail.places.length ? (
        <div className="grid gap-0.5 text-xs font-semibold">
          <span aria-hidden>
            Move within {who}’s {ship ? 'hold' : 'bag'}
          </span>
          <Select
            aria-label={`Move ${who}’s ${row.name} to`}
            value=""
            className="h-8"
            onChange={(event) =>
              event.target.value && actions.onMove(owner, row.id, event.target.value)
            }
          >
            <option value="">Move to…</option>
            {detail.places.map((place) => (
              <option key={place.id} value={place.id}>
                {place.name}
              </option>
            ))}
          </Select>
        </div>
      ) : null}
      {others.length ? (
        <form
          className="grid gap-0.5"
          onSubmit={(event) => {
            event.preventDefault()
            actions.onHand(owner, row.id, to, row.single ? 1 : Number(amount))
          }}
        >
          <span className="text-xs font-semibold">
            Hand over{row.holds ? `, with the ${things} in it` : ''}
          </span>
          <div className="flex flex-wrap gap-1">
            {row.single || row.count === 1 ? null : (
              <Input
                inputMode="numeric"
                aria-label={`How many ${row.name} to hand over, of ${row.count}`}
                value={amount}
                onChange={(event) => setSome(event.target.value.replace(/\D/g, ''))}
                className="h-8 w-14 px-2 tabular-nums"
              />
            )}
            <Select
              aria-label={`Who gets ${who}’s ${row.name}`}
              value={to}
              onChange={(event) => setTo(event.target.value)}
              containerClassName="min-w-24 flex-1"
              className="h-8"
            >
              {others.map((other) => (
                <option key={other.owner} value={other.owner}>
                  {other.name}
                </option>
              ))}
            </Select>
            <Button size="sm" type="submit">
              Hand over
            </Button>
          </div>
        </form>
      ) : null}
    </Panel>
  )
}

function HandCoins({
  who,
  others,
  onHand,
}: {
  who: string
  others: readonly Other[]
  onHand: (to: string, coin: Coin, typed: string) => void
}) {
  const [amount, setAmount] = useState('')
  const [coin, setCoin] = useState<Coin>('gp')
  const [to, setTo] = useState(others[0]?.owner ?? '')
  return (
    <form
      className="grid gap-0.5"
      onSubmit={(event) => {
        event.preventDefault()
        onHand(to, coin, amount)
        setAmount('')
      }}
    >
      <span className="text-xs font-semibold">Hand {who}’s coins to another character</span>
      <div className="flex flex-wrap gap-1">
        <Input
          inputMode="numeric"
          aria-label={`How many of ${who}’s coins to hand over`}
          placeholder="How many"
          value={amount}
          onChange={(event) => setAmount(event.target.value.replace(/\D/g, ''))}
          className="h-8 w-20 px-2 tabular-nums"
        />
        <Select
          aria-label="Which coins"
          value={coin}
          onChange={(event) => setCoin(event.target.value as Coin)}
          containerClassName="w-16"
          className="h-8 pr-7 pl-2"
        >
          {COINS.map((kind) => (
            <option key={kind} value={kind}>
              {kind}
            </option>
          ))}
        </Select>
        <Select
          aria-label={`Who gets ${who}’s coins`}
          value={to}
          onChange={(event) => setTo(event.target.value)}
          containerClassName="min-w-24 flex-1"
          className="h-8"
        >
          {others.map((other) => (
            <option key={other.owner} value={other.owner}>
              {other.name}
            </option>
          ))}
        </Select>
        <Button size="sm" type="submit" disabled={!amount}>
          Hand over
        </Button>
      </div>
    </form>
  )
}

/** A purse amount the DM types over: the new amount, or a step with a sign. */
function CoinField({
  amount,
  label: name,
  onCommit,
}: {
  amount: number
  label: string
  onCommit: (typed: string) => void
}) {
  const shown = amount.toLocaleString('en')
  return (
    <Input
      inputMode="text"
      aria-label={name}
      title="Type an amount to set it, or +50 or -20 to add or take away"
      defaultValue={shown}
      className="h-7 min-w-0 flex-1 px-1.5 text-right tabular-nums"
      onFocus={(event) => event.target.select()}
      onKeyDown={(event) => {
        if (event.key === 'Enter') event.currentTarget.blur()
        if (event.key === 'Escape') {
          event.currentTarget.value = shown
          event.currentTarget.blur()
        }
      }}
      onBlur={(event) => {
        const typed = event.target.value.trim()
        event.target.value = shown
        if (typed && typed !== shown && typed !== String(amount)) onCommit(typed)
      }}
    />
  )
}

function NumberField({
  value,
  label: name,
  onCommit,
}: {
  value: number
  label: string
  onCommit: (count: number) => void
}) {
  return (
    <Input
      inputMode="numeric"
      aria-label={name}
      defaultValue={value}
      className="h-8 w-14 px-1.5 text-center tabular-nums"
      onFocus={(event) => event.target.select()}
      onKeyDown={(event) => {
        if (event.key === 'Enter') event.currentTarget.blur()
      }}
      onBlur={(event) => {
        const typed = event.target.value.trim()
        event.target.value = String(value)
        if (/^\d+$/.test(typed) && Number(typed) !== value) onCommit(Number(typed))
      }}
    />
  )
}

/** Finds an item on the campaign's list; picking a hit puts one on the character. */
function AddItem({
  who,
  search,
  onAdd,
}: {
  who: string
  search: ((query: string) => readonly Hit[]) | undefined
  onAdd: (item: string) => void
}) {
  const [query, setQuery] = useState('')
  const hits = query.trim() && search ? search(query) : []
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1">
      <Input
        type="search"
        aria-label={`Add an item to ${who}’s bag`}
        placeholder={search ? `Add an item to ${who}…` : 'Loading the item list…'}
        disabled={!search}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="h-8"
      />
      {hits.length ? (
        <ul className="border-border grid grid-cols-[minmax(0,1fr)] rounded-lg border p-0.5">
          {hits.map((hit) => (
            <li key={hit.id}>
              <button
                type="button"
                className={rowButton}
                aria-label={`Add ${hit.name} to ${who}`}
                onClick={() => onAdd(hit.id)}
              >
                <Plus aria-hidden className="size-3.5 shrink-0" />
                <span className="min-w-0 flex-1 truncate">{hit.name}</span>
                <span className="text-muted-foreground text-xs">{hit.type}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : query.trim() && search ? (
        <p className="text-muted-foreground text-xs">Nothing on the item list matches.</p>
      ) : null}
    </div>
  )
}
