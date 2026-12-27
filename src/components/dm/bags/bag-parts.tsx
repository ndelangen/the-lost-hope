import {
  Backpack,
  Hammer,
  History,
  Link2,
  Minus,
  Plus,
  Sparkles,
  Swords,
  Trash2,
  Utensils,
  X,
} from 'lucide-react'
import { useState } from 'react'

import { LibraryImage } from '#/components/library/library-image'
import { Avatar } from '#/components/ui/avatar'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Select } from '#/components/ui/select'
import { BAG_KIND_NAMES, type BagKind, type BagTile, type ItemLook } from '#/lib/dm-bag-looks'
import { ItemIcon } from '#/lib/item-icons'
import { COIN_NAMES, type Coin } from '#/lib/player-sheet'
import { cn } from '#/lib/utils'

/** Whose bag: a character or a ship, as the page shows them. */
export type BagFace = { owner: string; name: string; avatar?: string; ship: boolean }

/** One bag on the Now view: its face, purse and entries by kind. */
export type NowBag = BagFace & {
  coins: readonly { coin: Coin; amount: number }[]
  kinds: readonly { kind: BagKind; tiles: BagTile[] }[]
}

/** What the DM can do to the bags from the Now view. */
export type NowActions = {
  onAdd: (owner: string, item: string) => void
  onCoins: (owner: string, coin: Coin, typed: string) => void
  onCount: (owner: string, id: string, count: number) => void
  onRemove: (owner: string, id: string, contents: 'remove' | 'keep') => void
  onMove: (owner: string, id: string, place: string) => void
  onAttune: (owner: string, id: string, attuned: boolean) => void
  onHand: (owner: string, id: string, to: string, count: number) => void
  /** Opens the changes on one bag's item. */
  onHistory: (owner: string, item: string) => void
}

export type ItemHit = { id: string; name: string; look: ItemLook }

const KIND_ICONS = { special: Sparkles, arms: Swords, tools: Hammer, food: Utensils } as const

const KIND_TONES: Record<BagKind, string> = {
  special: 'text-violet-700 dark:text-violet-300',
  arms: 'text-rose-700 dark:text-rose-300',
  tools: 'text-sky-700 dark:text-sky-300',
  food: 'text-amber-700 dark:text-amber-300',
}

/** A kind's icon in its colour, with its name where there is room for it. */
export function KindMark({
  kind,
  count,
  named,
}: {
  kind: BagKind
  count?: number
  named?: boolean
}) {
  const Icon = KIND_ICONS[kind]
  return (
    <span
      className={cn('flex items-center gap-1 text-sm font-semibold', KIND_TONES[kind])}
      title={BAG_KIND_NAMES[kind]}
    >
      <Icon aria-hidden className="size-4" />
      {named ? BAG_KIND_NAMES[kind] : <span className="sr-only">{BAG_KIND_NAMES[kind]}</span>}
      {count === undefined ? null : <span className="tabular-nums">{count}</span>}
    </span>
  )
}

/** An item's artwork, or its icon or first letter where it has none, as a square. */
export function ItemPicture({
  look,
  name,
  className,
}: {
  look: ItemLook
  name: string
  className?: string
}) {
  const box = cn('bg-muted block shrink-0 rounded-lg object-cover', className)
  if (look.picture?.startsWith('/assets/library/'))
    return <LibraryImage src={look.picture} alt="" sizes="64px" maxWidth={128} className={box} />
  if (look.picture) return <Avatar src={look.picture} sizes="64px" maxWidth={128} className={box} />
  return (
    <span
      aria-hidden
      className={cn(box, 'text-muted-foreground flex items-center justify-center font-semibold')}
    >
      {look.icon ? <ItemIcon icon={look.icon} className="size-1/2" /> : name.slice(0, 1)}
    </span>
  )
}

/** A face to recognise a bag's owner by, with their name for screen readers and on hover. */
export function Face({ face, className }: { face: BagFace; className?: string }) {
  return face.avatar ? (
    <Avatar src={face.avatar} alt={face.name} sizes="48px" maxWidth={128} className={className} />
  ) : (
    <span
      className={cn(
        'bg-muted flex shrink-0 items-center justify-center rounded-full text-xs font-semibold',
        className,
      )}
    >
      {face.name.slice(0, 1)}
    </span>
  )
}

/** One entry of a bag as a picture to press: how many on its corner, its name under it. */
export function ItemTile({
  name,
  look,
  count,
  attuned,
  container,
  active,
  onOpen,
  children,
}: {
  name: string
  look: ItemLook
  /** Shown from 2 up. */
  count?: number
  attuned?: boolean
  container?: boolean
  active?: boolean
  onOpen: () => void
  /** What goes under the name: who has it. */
  children?: React.ReactNode
}) {
  return (
    <button
      type="button"
      data-tile={name}
      onClick={onOpen}
      className={cn(
        'hover:bg-accent flex w-[5.25rem] cursor-pointer flex-col items-center gap-1 rounded-xl p-1.5 text-center',
        active && 'bg-accent ring-primary ring-2',
      )}
    >
      <span className="relative">
        <ItemPicture look={look} name={name} className="size-16 text-xl" />
        {count !== undefined && count > 1 ? (
          <span className="bg-foreground text-background absolute -right-1.5 -bottom-1 rounded-full px-1.5 text-xs font-bold tabular-nums">
            {count}
          </span>
        ) : null}
        {attuned ? (
          <span
            title="Attuned"
            className="absolute -top-1 -left-1 rounded-full bg-teal-600 p-0.5 text-white"
          >
            <Link2 aria-hidden className="size-3" />
          </span>
        ) : null}
        {container ? (
          <span
            title="Holds other things"
            className="bg-card border-border absolute -top-1 -right-1.5 rounded-full border p-0.5"
          >
            <Backpack aria-hidden className="size-3" />
          </span>
        ) : null}
      </span>
      <span className="line-clamp-2 w-full text-xs leading-tight [overflow-wrap:anywhere]">
        {name}
      </span>
      {children}
    </button>
  )
}

/** Finds an item on the campaign's list by typing; picking a hit puts one in the bag. */
export function AddBox({
  label,
  search,
  onPick,
}: {
  /** "Add an item to Cassian". */
  label: string
  search: ((query: string) => readonly ItemHit[]) | undefined
  onPick: (item: string) => void
}) {
  const [query, setQuery] = useState('')
  const hits = query.trim() && search ? search(query) : []
  return (
    <div className="relative w-64">
      <Input
        type="search"
        aria-label={label}
        placeholder={`${label}…`}
        disabled={!search}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="h-9"
      />
      {query.trim() ? (
        <ul className="border-border bg-card absolute inset-x-0 top-10 z-20 grid rounded-xl border-2 p-1 shadow-lg">
          {hits.map((hit) => (
            <li key={hit.id}>
              <button
                type="button"
                aria-label={`${label}: ${hit.name}`}
                onClick={() => {
                  setQuery('')
                  onPick(hit.id)
                }}
                className="hover:bg-accent flex w-full cursor-pointer items-center gap-2 rounded-lg p-1 text-left text-sm"
              >
                <ItemPicture look={hit.look} name={hit.name} className="size-8" />
                <span className="min-w-0 flex-1 truncate">{hit.name}</span>
                <Plus aria-hidden className="text-muted-foreground size-4" />
              </button>
            </li>
          ))}
          {hits.length === 0 ? (
            <li className="text-muted-foreground p-1 text-xs">Nothing on the item list matches.</li>
          ) : null}
        </ul>
      ) : null}
    </div>
  )
}

/** A purse amount the DM types over: the new amount, or a step with a sign. */
export function CoinField({
  coin,
  amount,
  who,
  onCommit,
}: {
  coin: Coin
  amount: number
  who: string
  onCommit: (typed: string) => void
}) {
  const shown = amount.toLocaleString('en')
  return (
    <label className="flex items-center gap-1">
      <span className="text-muted-foreground text-xs font-semibold uppercase">{coin}</span>
      <Input
        key={amount}
        inputMode="text"
        aria-label={`${who}’s ${COIN_NAMES[coin].toLowerCase()} pieces. Type an amount to set it, or +50 or -20 to add or take away`}
        title="Type an amount to set it, or +50 or -20 to add or take away"
        defaultValue={shown}
        className="h-8 w-20 px-1.5 text-right tabular-nums"
        onFocus={(event) => event.target.select()}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
        }}
        onBlur={(event) => {
          const typed = event.target.value.trim()
          event.target.value = shown
          if (typed && typed !== shown && typed !== String(amount)) onCommit(typed)
        }}
      />
    </label>
  )
}

/** One bag's entry of the open item: whose it is, with where it can move. */
export type PanelEntry = {
  face: BagFace
  tile: BagTile
  places: readonly { id: string; name: string }[]
}

/**
 * The open item, beside the bags: its picture, and for each bag that has it how many, who to
 * hand it to, and the rarer actions.
 */
export function ItemPanel({
  item,
  name,
  look,
  entries,
  faces,
  actions,
  onClose,
}: {
  /** The item's id, `equipment:rope`. */
  item: string
  name: string
  look: ItemLook
  entries: readonly PanelEntry[]
  /** Every bag, to hand it to. */
  faces: readonly BagFace[]
  actions: NowActions
  onClose: () => void
}) {
  return (
    <aside
      aria-label={name}
      className="border-border bg-card fixed top-16 right-0 bottom-0 z-30 grid w-[22rem] content-start gap-4 overflow-y-auto border-l-2 p-4 shadow-2xl"
    >
      <div className="flex items-start gap-3">
        <ItemPicture look={look} name={name} className="size-24 text-3xl" />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg leading-tight font-bold">{name}</h2>
          <KindMark kind={look.kind} named />
        </div>
        <Button size="icon" variant="ghost" aria-label="Close" onClick={onClose}>
          <X aria-hidden className="size-4" />
        </Button>
      </div>
      {entries.map((entry) => (
        <PanelHolding
          key={`${entry.face.owner}:${entry.tile.id}`}
          entry={entry}
          others={faces.filter((face) => face.owner !== entry.face.owner)}
          actions={actions}
        />
      ))}
      {entries.length === 0 ? (
        <p className="text-muted-foreground text-sm">Nobody has it.</p>
      ) : null}
      <section aria-label={`Add one ${name}`} className="grid gap-1.5">
        <p className="text-xs font-semibold">Add one to</p>
        <div className="flex flex-wrap gap-1">
          {faces.map((face) => (
            <button
              key={face.owner}
              type="button"
              aria-label={`Add one ${name} to ${face.name}`}
              onClick={() => actions.onAdd(face.owner, item)}
              className="hover:bg-accent flex w-[3.9rem] cursor-pointer flex-col items-center gap-0.5 rounded-lg p-1 text-xs"
            >
              <Face face={face} className="size-8" />
              <span className="w-full truncate">{face.name}</span>
            </button>
          ))}
        </div>
      </section>
    </aside>
  )
}

function PanelHolding({
  entry: { face, tile, places },
  others,
  actions,
}: {
  entry: PanelEntry
  others: readonly BagFace[]
  actions: NowActions
}) {
  const { owner } = face
  const [some, setSome] = useState(String(tile.count))
  const amount = Math.min(Number(some) || 1, tile.count)
  return (
    <section
      aria-label={`${face.name}’s ${tile.name}`}
      className="border-border grid gap-3 rounded-xl border p-3"
    >
      <div className="flex items-center gap-2">
        <Face face={face} className="size-9" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="font-semibold">{face.name}</p>
          <p className="text-muted-foreground text-xs">
            {tile.inside ? `in ${tile.inside}` : face.ship ? 'loose in the hold' : 'on them'}
            {tile.holds ? ` · holds ${tile.holds}` : ''}
          </p>
        </div>
        {tile.single ? null : (
          <fieldset aria-label={`How many ${tile.name} ${face.name} has`} className="flex gap-0.5">
            <Button
              size="icon"
              aria-label={`One ${tile.name} less`}
              onClick={() => actions.onCount(owner, tile.id, tile.count - 1)}
            >
              <Minus aria-hidden className="size-4" />
            </Button>
            <Input
              key={tile.count}
              inputMode="numeric"
              aria-label={`Exact number of ${tile.name}`}
              defaultValue={tile.count}
              className="h-8 w-12 px-1 text-center tabular-nums"
              onFocus={(event) => event.target.select()}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.currentTarget.blur()
              }}
              onBlur={(event) => {
                const typed = event.target.value.trim()
                event.target.value = String(tile.count)
                if (/^\d+$/.test(typed) && Number(typed) !== tile.count)
                  actions.onCount(owner, tile.id, Number(typed))
              }}
            />
            <Button
              size="icon"
              aria-label={`One ${tile.name} more`}
              onClick={() => actions.onCount(owner, tile.id, tile.count + 1)}
            >
              <Plus aria-hidden className="size-4" />
            </Button>
          </fieldset>
        )}
      </div>

      <div className="grid gap-1.5">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span>Give</span>
          {tile.single || tile.count === 1 ? null : (
            <Input
              inputMode="numeric"
              aria-label={`How many ${tile.name} to give, of ${tile.count}`}
              value={some}
              onChange={(event) => setSome(event.target.value.replace(/\D/g, ''))}
              className="h-7 w-12 px-1 text-center tabular-nums"
            />
          )}
          <span>to</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {others.map((other) => (
            <button
              key={other.owner}
              type="button"
              aria-label={`Give ${face.name}’s ${tile.name} to ${other.name}`}
              onClick={() => actions.onHand(owner, tile.id, other.owner, tile.single ? 1 : amount)}
              className="hover:bg-accent flex w-[4.4rem] cursor-pointer flex-col items-center gap-0.5 rounded-lg p-1 text-xs"
            >
              <Face face={other} className="size-10" />
              <span className="w-full truncate">{other.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {tile.attunes ? (
          <Button
            size="sm"
            aria-pressed={tile.attuned}
            className={cn(tile.attuned && 'border-teal-500/60 bg-teal-500/15')}
            onClick={() => actions.onAttune(owner, tile.id, !tile.attuned)}
          >
            <Link2 aria-hidden className="size-3.5" />
            {tile.attuned ? 'Attuned. End it' : 'Attune'}
          </Button>
        ) : null}
        {places.length ? (
          <Select
            aria-label={`Move ${face.name}’s ${tile.name} to`}
            value=""
            className="h-8"
            containerClassName="w-32"
            onChange={(event) =>
              event.target.value && actions.onMove(owner, tile.id, event.target.value)
            }
          >
            <option value="">Move to…</option>
            {places.map((place) => (
              <option key={place.id} value={place.id}>
                {place.name}
              </option>
            ))}
          </Select>
        ) : null}
        <Button
          size="sm"
          variant="ghost"
          title="Every logged change to it"
          onClick={() => actions.onHistory(owner, tile.item)}
        >
          <History aria-hidden className="size-3.5" /> History
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="text-red-700 dark:text-red-400"
          title={tile.holds ? 'Removes it and leaves what it holds' : undefined}
          onClick={() => actions.onRemove(owner, tile.id, 'keep')}
        >
          <Trash2 aria-hidden className="size-3.5" /> Remove
        </Button>
      </div>
    </section>
  )
}
