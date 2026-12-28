import { Backpack, Hammer, Hand, History, Link2, Minus, Plus, Trash2, X } from 'lucide-react'
import { memo, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import {
  GiCrossedSwords,
  GiCrystalBall,
  GiKnapsack,
  GiMeal,
  GiQuiver,
  GiRoundBottomFlask,
  GiThrownSpear,
} from 'react-icons/gi'

import { Avatar } from '#/components/ui/avatar'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Select } from '#/components/ui/select'
import {
  BAG_KIND_NAMES,
  type BagFace,
  type BagKind,
  type BagTile,
  type ItemLook,
} from '#/lib/dm-bag-looks'
import { ItemIcon } from '#/lib/item-icons'
import { COIN_NAMES, type Coin } from '#/lib/player-sheet'
import { candidateSrc } from '#/lib/responsive-images'
import { cn } from '#/lib/utils'

/*
 * The pieces a bag is shown and edited with. They take display-ready props and callbacks and read
 * no campaign data, library or store, so a player's sheet can use them too.
 */

/** What can be done to the bags from the Now view. */
export type NowActions = {
  onAdd: (owner: string, item: string) => void
  onCoins: (owner: string, coin: Coin, typed: string) => void
  onHandCoins: (owner: string, to: string, coin: Coin, typed: string) => void
  onCount: (owner: string, id: string, count: number) => void
  onRemove: (owner: string, id: string, contents: 'remove' | 'keep') => void
  /** `some` moves that many of a stack and leaves the rest. */
  onMove: (owner: string, id: string, place: string, some?: number) => void
  onAttune: (owner: string, id: string, attuned: boolean) => void
  /** Hands it to another bag, onto them or into the container of theirs that `into` names. */
  onHand: (owner: string, id: string, to: string, count: number, into?: string) => void
  /** Opens the changes on one bag's item, where there is a log to show. */
  onHistory?: (owner: string, item: string) => void
}

export type ItemHit = { id: string; name: string; look: ItemLook }

const KIND_ICONS = {
  special: GiCrystalBall,
  arms: GiCrossedSwords,
  ammunition: GiQuiver,
  tools: Hammer,
  gear: GiKnapsack,
  food: GiMeal,
} as const satisfies Record<BagKind, unknown>

/** A kind's icon with its name. */
export function KindMark({ kind }: { kind: BagKind }) {
  const Icon = KIND_ICONS[kind]
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon aria-hidden className="size-4" />
      {BAG_KIND_NAMES[kind]}
    </span>
  )
}

const STAND_INS = { flask: GiRoundBottomFlask, spear: GiThrownSpear } as const

/** What stands in for an item nobody painted yet: its own icon, or one for what it is. */
function StandIn({ look }: { look: ItemLook }) {
  if (look.icon) return <ItemIcon icon={look.icon} className="size-3/5" />
  const Icon = look.standIn ? STAND_INS[look.standIn] : KIND_ICONS[look.kind]
  return <Icon aria-hidden className="size-3/5" />
}

/** The widest copy a slot's picture ever needs: a 64 px square on a dense screen. */
const SHARP = 128

/** An item's artwork filling its square, or a drawn stand-in where it has none. */
export function ItemPicture({ look }: { look: ItemLook }) {
  const art = look.picture
  return (
    <span
      data-art
      className="bg-muted text-muted-foreground flex size-full items-center justify-center overflow-hidden rounded-[inherit]"
    >
      {art ? (
        <img
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          src={candidateSrc(art.base, art.widths.find((width) => width >= SHARP) ?? SHARP)}
          srcSet={art.widths
            .map((width) => `${candidateSrc(art.base, width)} ${width}w`)
            .join(', ')}
          sizes="64px"
          className="size-full object-cover"
        />
      ) : (
        <StandIn look={look} />
      )}
    </span>
  )
}

/** A plain round portrait to recognise a bag's owner by. */
export function Face({ face, className }: { face: BagFace; className?: string }) {
  return face.avatar ? (
    <Avatar src={face.avatar} sizes="48px" maxWidth={128} className={cn('size-10', className)} />
  ) : (
    <span
      className={cn(
        'bg-muted text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold',
        className,
      )}
    >
      {face.holding ? <Hand aria-hidden className="size-1/2" /> : face.name.slice(0, 1)}
    </span>
  )
}

const corner =
  'bg-background/90 text-foreground absolute flex items-center rounded px-1 text-xs font-semibold tabular-nums'

/**
 * One entry of a bag as a slot: its picture to press or pick up, how many, and its name. It only
 * draws again when what it shows changes, so its handlers have to stay the same between renders.
 */
export const Slot = memo(function Slot({
  owner,
  tile,
  active,
  lifted,
  holder,
  drop,
  taking,
  onOpen,
  onPointerDown,
}: {
  /** The bag it is in. */
  owner: string
  tile: BagTile
  /** Its actions are open. */
  active: boolean
  /** It is being carried: the slot shows where it came from. */
  lifted: boolean
  /** Whose it is, where slots of several bags stand together. */
  holder?: BagFace
  /** A container's key as a place to drop things into. */
  drop?: string
  /** Something carried is over it and would go into it. */
  taking?: boolean
  onOpen: (owner: string, tile: BagTile) => void
  onPointerDown: (event: PointerEvent<HTMLElement>, owner: string, tile: BagTile) => void
}) {
  return (
    <button
      type="button"
      data-tile={tile.name}
      data-entry={`${owner}|${tile.id}`}
      {...(drop ? { 'data-drop-owner': drop } : {})}
      aria-pressed={active}
      aria-label={
        tile.container
          ? `${tile.name}, ${tile.holds ? `holds ${tile.holds}` : 'empty'}`
          : tile.count > 1
            ? `${tile.name}, ${tile.count}`
            : tile.name
      }
      className={cn(
        'group focus-visible:ring-ring/40 relative aspect-square cursor-pointer rounded-lg outline-none select-none focus-visible:ring-2',
        active ? 'ring-primary ring-2' : 'hover:ring-ring/60 hover:ring-1',
        lifted && 'opacity-40',
        taking && 'ring-ring ring-2',
      )}
      onClick={() => onOpen(owner, tile)}
      onPointerDown={(event) => onPointerDown(event, owner, tile)}
      onDragStart={(event) => event.preventDefault()}
    >
      <ItemPicture look={tile.look} />
      {tile.count > 1 ? (
        <span className={cn(corner, 'right-0.5 bottom-0.5')}>{tile.count}</span>
      ) : null}
      {tile.attuned ? (
        <span className={cn(corner, 'top-0.5 left-0.5 py-0.5')}>
          <Link2 aria-label="Attuned" className="size-3" />
        </span>
      ) : null}
      {holder ? (
        <span className="absolute -top-1 -right-1" title={holder.name}>
          <Face face={holder} className="ring-background size-5 text-[10px] ring-2" />
        </span>
      ) : null}
      {tile.container ? (
        <span
          className={cn(
            corner,
            'right-0.5 bottom-0.5 gap-0.5',
            tile.holds === 0 && 'text-muted-foreground font-normal',
          )}
        >
          <Backpack aria-hidden className="size-3" />
          {tile.holds}
        </span>
      ) : null}
      <span
        aria-hidden
        className="bg-card text-card-foreground border-border pointer-events-none absolute bottom-full left-1/2 z-20 mb-1 hidden w-max max-w-48 -translate-x-1/2 rounded-md border px-2 py-1 text-left text-xs shadow-md group-hover:block group-focus-visible:block"
      >
        <b className="block font-semibold">{tile.name}</b>
        <span className="text-muted-foreground">
          {holder ? `${holder.name} · ` : ''}
          {BAG_KIND_NAMES[tile.look.kind]}
          {tile.inside ? ` · in ${tile.inside}` : ''}
          {tile.count > 1 ? ` · ${tile.count}` : ''}
          {tile.container ? ` · ${tile.holds ? `holds ${tile.holds}` : 'empty'}` : ''}
        </span>
      </span>
    </button>
  )
})

/** A faint empty slot, to fill a row out. */
export function Well() {
  return <i aria-hidden className="bg-muted/30 aspect-square rounded-lg" />
}

/** Finds an item on the campaign's list by typing; picking a hit hands it on. */
export function AddBox({
  label,
  search,
  onPick,
}: {
  /** "Add an item to Cassian". */
  label: string
  search: (query: string) => readonly ItemHit[]
  onPick: (item: string) => void
}) {
  const [query, setQuery] = useState('')
  const hits = query.trim() ? search(query) : []
  return (
    <div className="relative w-full sm:w-64">
      <Input
        type="search"
        aria-label={label}
        placeholder={`${label}…`}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {query.trim() ? (
        <ul className="bg-card border-border absolute inset-x-0 top-full z-30 mt-1 grid rounded-lg border p-1 shadow-md">
          {hits.map((hit) => (
            <li key={hit.id}>
              <button
                type="button"
                aria-label={`${label}: ${hit.name}`}
                className="hover:bg-accent flex w-full cursor-pointer items-center gap-2 rounded-md p-1.5 text-left text-sm"
                onClick={() => {
                  setQuery('')
                  onPick(hit.id)
                }}
              >
                <span className="size-8 shrink-0 rounded-md">
                  <ItemPicture look={hit.look} />
                </span>
                <span className="min-w-0 flex-1">{hit.name}</span>
                <Plus aria-hidden className="text-muted-foreground size-4" />
              </button>
            </li>
          ))}
          {hits.length === 0 ? (
            <li className="text-muted-foreground p-1.5 text-sm">
              Nothing on the item list matches.
            </li>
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
    <label className="text-muted-foreground flex items-center gap-1 text-xs font-semibold">
      <Input
        key={amount}
        inputMode="text"
        className="text-foreground h-8 w-20 px-2 text-right tabular-nums"
        aria-label={`${who}’s ${COIN_NAMES[coin].toLowerCase()} pieces. Type an amount to set it, or +50 or -20 to add or take away`}
        title="Type an amount to set it, or +50 or -20 to add or take away"
        defaultValue={shown}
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
      {coin}
    </label>
  )
}

/** A row of faces to press: one press does the thing for that bag. */
export function FaceRow({
  faces,
  label,
  onPick,
}: {
  faces: readonly BagFace[]
  label: (face: BagFace) => string
  onPick: (owner: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-0.5">
      {faces.map((face) => (
        <button
          key={face.owner}
          type="button"
          aria-label={label(face)}
          title={label(face)}
          className="hover:bg-accent text-muted-foreground hover:text-foreground flex w-12 cursor-pointer flex-col items-center gap-0.5 rounded-lg p-1 text-[11px] leading-tight font-semibold"
          onClick={() => onPick(face.owner)}
        >
          <Face face={face} className="size-9" />
          <span className="w-full truncate">{face.name}</span>
        </button>
      ))}
    </div>
  )
}

/**
 * The picked entry of one bag: its name and where it is, what it is and the way to its page, how
 * many, the faces to give some or all of it to, and the rarer actions. On a phone it comes up from
 * the bottom of the screen.
 */
export function ItemCard({
  face,
  where,
  keptWhere,
  giveLabel,
  tile,
  about,
  worth,
  page,
  places,
  others,
  actions,
  onClose,
}: {
  /** The bag the entry is in. */
  face: BagFace
  /** Where it is, in a few words: "Auren", "In your holding area". */
  where: string
  /** Where a removed container's things stay: "on Auren", "in the hold". */
  keptWhere: string
  /** What a press on another bag's face does: "Give Rope to Swift". */
  giveLabel: (other: BagFace) => string
  tile: BagTile
  /** What it is and does, in a few lines. */
  about?: string
  /** What the books say it costs and weighs: "2 gp · 3 lb". */
  worth?: string
  /** The link to the item's own page, where it has one. */
  page?: ReactNode
  /** Where in the bag it can move. */
  places: readonly { id: string; name: string }[]
  /** Every other bag that can take it. */
  others: readonly BagFace[]
  actions: NowActions
  onClose: () => void
}) {
  const { owner } = face
  const { onHistory } = actions
  /** How many to give, once typed; untouched, it is all of them, however many that becomes. */
  const [some, setSome] = useState<string>()
  const [removing, setRemoving] = useState(false)
  const amount = Math.min(Number(some ?? tile.count) || 1, tile.count)
  // A card that opens takes the focus, so the keyboard is at its actions and not back in the bag.
  const card = useRef<HTMLElement>(null)
  useEffect(() => card.current?.focus({ preventScroll: true }), [])
  // Escape closes it while the keyboard is in it.
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const key = (pressed: KeyboardEvent) => {
      if (pressed.key === 'Escape' && card.current?.contains(document.activeElement))
        close.current()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  const counted = !tile.single
  const things = tile.holds === 1 ? 'thing' : `${tile.holds} things`
  const holds = `${tile.holds} ${tile.holds === 1 ? 'thing' : 'things'}`
  return (
    <section
      ref={card}
      tabIndex={-1}
      aria-label={tile.name}
      className="max-lg:bg-card max-lg:border-border grid gap-3 outline-none max-lg:fixed max-lg:inset-x-2 max-lg:bottom-20 max-lg:z-40 max-lg:max-h-[70dvh] max-lg:overflow-y-auto max-lg:rounded-xl max-lg:border max-lg:p-3 max-lg:shadow-lg"
    >
      <>
        <div className="flex items-start gap-3">
          <span className="size-14 shrink-0 rounded-lg">
            <ItemPicture look={tile.look} />
          </span>
          <div className="grid min-w-0 flex-1 gap-0.5">
            <h2 className="leading-tight font-semibold">{tile.name}</h2>
            <p className="text-muted-foreground text-xs">
              {where}
              {tile.inside ? ` · in ${tile.inside}` : ''}
              {tile.container ? (tile.holds ? ` · holds ${holds}` : ' · empty') : ''}
              {tile.attuned ? ' · attuned' : ''}
            </p>
          </div>
          <Button size="icon" variant="ghost" aria-label="Close" onClick={onClose}>
            <X aria-hidden className="size-4" />
          </Button>
        </div>

        {about || worth || page ? (
          <div className="grid gap-1 text-sm">
            {about ? <p className="line-clamp-6">{about}</p> : null}
            {worth ? <p className="text-muted-foreground">{worth}</p> : null}
            {page}
          </div>
        ) : null}

        {counted ? (
          <fieldset
            aria-label={`How many ${tile.name} there are`}
            className="flex items-center gap-1"
          >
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
              className="h-8 w-16 px-2 text-center tabular-nums"
              aria-label={`Exact number of ${tile.name}`}
              defaultValue={tile.count}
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
        ) : null}

        <div className="grid gap-1">
          <h3 className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold">
            Give
            {counted && tile.count > 1 ? (
              <>
                <Input
                  inputMode="numeric"
                  className="h-7 w-12 px-1 text-center tabular-nums"
                  aria-label={`How many ${tile.name} to give, of ${tile.count}`}
                  value={some ?? String(tile.count)}
                  onChange={(event) => setSome(event.target.value.replaceAll(/\D/g, ''))}
                />
                of {tile.count}
              </>
            ) : null}{' '}
            to
          </h3>
          <FaceRow
            faces={others}
            label={giveLabel}
            onPick={(to) => actions.onHand(owner, tile.id, to, counted ? amount : 1)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {tile.attunes ? (
            <Button
              size="sm"
              aria-pressed={tile.attuned}
              onClick={() => actions.onAttune(owner, tile.id, !tile.attuned)}
            >
              <Link2 aria-hidden className="size-3.5" />
              {tile.attuned ? 'End attunement' : 'Attune'}
            </Button>
          ) : null}
          {places.length ? (
            <Select
              className="h-8 text-xs sm:text-xs"
              aria-label={`Move ${tile.name} to`}
              value=""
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
          {onHistory ? (
            <Button
              size="sm"
              title="Every logged change to it"
              onClick={() => onHistory(owner, tile.item)}
            >
              <History aria-hidden className="size-3.5" /> History
            </Button>
          ) : null}
          <Button
            size="sm"
            variant="danger"
            aria-expanded={tile.holds ? removing : undefined}
            onClick={() =>
              tile.holds ? setRemoving(!removing) : actions.onRemove(owner, tile.id, 'remove')
            }
          >
            <Trash2 aria-hidden className="size-3.5" /> Remove
          </Button>
        </div>

        {removing && tile.holds ? (
          <div className="grid gap-1.5 text-sm">
            <p>
              {tile.name} holds {holds}. What happens to {tile.holds === 1 ? 'it' : 'them'}?
            </p>
            <div className="flex flex-wrap gap-1.5">
              <Button
                size="sm"
                className="h-auto min-h-8 py-1 whitespace-normal"
                onClick={() => actions.onRemove(owner, tile.id, 'keep')}
              >
                Remove it, keep the {things} {keptWhere}
              </Button>
              <Button
                size="sm"
                variant="danger"
                className="h-auto min-h-8 py-1 whitespace-normal"
                onClick={() => actions.onRemove(owner, tile.id, 'remove')}
              >
                Remove it and the {things}
              </Button>
            </div>
          </div>
        ) : null}
      </>
    </section>
  )
}
