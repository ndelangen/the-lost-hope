import { Backpack, History, Link2, Minus, Plus, Trash2, X } from 'lucide-react'
import { useState, type PointerEvent } from 'react'
import {
  GiCrossedSwords,
  GiCrystalBall,
  GiKnapsack,
  GiMeal,
  GiRoundBottomFlask,
  GiThrownSpear,
} from 'react-icons/gi'

import { LibraryImage } from '#/components/library/library-image'
import { Avatar } from '#/components/ui/avatar'
import { BAG_KIND_NAMES, type BagKind, type BagTile, type ItemLook } from '#/lib/dm-bag-looks'
import { ItemIcon } from '#/lib/item-icons'
import { COIN_NAMES, type Coin } from '#/lib/player-sheet'
import { cn } from '#/lib/utils'

/*
 * The pieces the bags page is built from. They carry `bags-*` class names and no looks of their
 * own: a look's stylesheet (`look-*.css`) draws them.
 */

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

const KIND_ICONS = {
  special: GiCrystalBall,
  arms: GiCrossedSwords,
  tools: GiKnapsack,
  food: GiMeal,
} as const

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
    <span className="bags-kind" data-kind={kind} title={BAG_KIND_NAMES[kind]}>
      <Icon aria-hidden />
      {named ? BAG_KIND_NAMES[kind] : <span className="sr-only">{BAG_KIND_NAMES[kind]}</span>}
      {count === undefined ? null : <b>{count}</b>}
    </span>
  )
}

/** What stands in for an item nobody painted yet: its own icon, or one for what it is. */
function StandIn({ look, name }: { look: ItemLook; name: string }) {
  if (look.icon) return <ItemIcon icon={look.icon} className="size-auto" />
  const Icon = /potion|flask|vial/i.test(name)
    ? GiRoundBottomFlask
    : /javelin|spear/i.test(name)
      ? GiThrownSpear
      : KIND_ICONS[look.kind]
  return <Icon aria-hidden />
}

/** An item's artwork as a square, or a drawn stand-in where it has none. */
export function ItemPicture({
  look,
  name,
  size = 64,
}: {
  look: ItemLook
  name: string
  /** How wide it shows, in pixels, to pick the file by. */
  size?: 64 | 192
}) {
  const sizes = `${size}px`
  const maxWidth = size === 64 ? 128 : 384
  const art = 'bags-art size-full rounded-[inherit] object-cover'
  return (
    <span className="bags-pic" data-art data-kind={look.kind} data-standin={!look.picture}>
      {look.picture?.startsWith('/assets/library/') ? (
        <LibraryImage src={look.picture} alt="" sizes={sizes} maxWidth={maxWidth} className={art} />
      ) : look.picture ? (
        <Avatar src={look.picture} sizes={sizes} maxWidth={maxWidth} className={art} />
      ) : (
        <StandIn look={look} name={name} />
      )}
    </span>
  )
}

/** A plain round portrait to recognise a bag's owner by. */
export function Face({ face, className }: { face: BagFace; className?: string }) {
  return (
    <span className={cn('bags-face', className)}>
      {face.avatar ? (
        <Avatar src={face.avatar} alt="" sizes="160px" maxWidth={384} className="size-full" />
      ) : (
        face.name.slice(0, 1)
      )}
    </span>
  )
}

/** One entry of a bag as a slot: its picture to press or pick up, how many, and its name. */
export function Slot({
  tile,
  active,
  lifted,
  delay,
  onOpen,
  onPointerDown,
}: {
  tile: BagTile
  /** Its detail is open. */
  active: boolean
  /** It is being carried: the slot shows where it came from. */
  lifted: boolean
  /** How long it waits before it arrives as the bag opens, in milliseconds. */
  delay: number
  onOpen: () => void
  onPointerDown: (event: PointerEvent<HTMLElement>) => void
}) {
  return (
    <button
      type="button"
      className="bags-slot"
      data-tile={tile.name}
      data-kind={tile.look.kind}
      data-lifted={lifted || undefined}
      aria-pressed={active}
      aria-label={tile.count > 1 ? `${tile.name}, ${tile.count}` : tile.name}
      style={{ animationDelay: `${delay}ms` }}
      onClick={onOpen}
      onPointerDown={onPointerDown}
      onDragStart={(event) => event.preventDefault()}
    >
      <ItemPicture look={tile.look} name={tile.name} />
      {tile.count > 1 ? <span className="bags-count">{tile.count}</span> : null}
      {tile.attuned ? (
        <span className="bags-mark" data-mark="attuned" title="Attuned">
          <Link2 aria-hidden />
        </span>
      ) : null}
      {tile.container ? (
        <span className="bags-mark" data-mark="container" title="Holds other things">
          <Backpack aria-hidden />
        </span>
      ) : null}
      <span className="bags-slot-name" aria-hidden>
        {tile.name}
      </span>
      <span className="bags-tip" aria-hidden>
        <b>{tile.name}</b>
        <small>
          {BAG_KIND_NAMES[tile.look.kind]}
          {tile.inside ? ` · in ${tile.inside}` : ''}
          {tile.count > 1 ? ` · ${tile.count}` : ''}
        </small>
      </span>
    </button>
  )
}

/** Finds an item on the campaign's list by typing; picking a hit hands it on. */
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
    <div className="bags-add">
      <input
        type="search"
        className="bags-input"
        aria-label={label}
        placeholder={`${label}…`}
        disabled={!search}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {query.trim() ? (
        <ul className="bags-add-hits">
          {hits.map((hit) => (
            <li key={hit.id}>
              <button
                type="button"
                aria-label={`${label}: ${hit.name}`}
                onClick={() => {
                  setQuery('')
                  onPick(hit.id)
                }}
              >
                <ItemPicture look={hit.look} name={hit.name} />
                <span>{hit.name}</span>
                <Plus aria-hidden />
              </button>
            </li>
          ))}
          {hits.length === 0 ? (
            <li className="bags-quiet">Nothing on the item list matches.</li>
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
    <label className="bags-coin" data-coin={coin}>
      <i aria-hidden />
      <input
        key={amount}
        inputMode="text"
        className="bags-input"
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
      <span>{coin}</span>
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
 * The open item, beside the bag: its picture large, and for each bag that has it how many, the
 * faces to hand it to, and the rarer actions.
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
    <section className="bags-item" aria-label={name} data-kind={look.kind}>
      <button type="button" className="bags-item-close" aria-label="Close" onClick={onClose}>
        <X aria-hidden />
      </button>
      <div className="bags-item-art">
        <ItemPicture look={look} name={name} size={192} />
      </div>
      <h2 className="bags-item-name">{name}</h2>
      <KindMark kind={look.kind} named />
      {entries.map((entry) => (
        <Holding
          key={`${entry.face.owner}:${entry.tile.id}`}
          entry={entry}
          others={faces.filter((face) => face.owner !== entry.face.owner)}
          actions={actions}
        />
      ))}
      {entries.length === 0 ? <p className="bags-quiet">Nobody has it.</p> : null}
      <section aria-label={`Add one ${name}`} className="bags-give">
        <h3>Add one to</h3>
        <FaceRow
          faces={faces}
          label={(face) => `Add one ${name} to ${face.name}`}
          onPick={(owner) => actions.onAdd(owner, item)}
        />
      </section>
    </section>
  )
}

/** A row of faces to press: one press does the thing for that bag. */
function FaceRow({
  faces,
  label,
  onPick,
}: {
  faces: readonly BagFace[]
  label: (face: BagFace) => string
  onPick: (owner: string) => void
}) {
  return (
    <div className="bags-faces">
      {faces.map((face) => (
        <button
          key={face.owner}
          type="button"
          aria-label={label(face)}
          onClick={() => onPick(face.owner)}
        >
          <Face face={face} />
          <span>{face.name}</span>
        </button>
      ))}
    </div>
  )
}

function Holding({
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
  const counted = !tile.single
  return (
    <section aria-label={`${face.name}’s ${tile.name}`} className="bags-holding">
      <header>
        <Face face={face} />
        <p>
          <b>{face.name}</b>
          <small>
            {tile.inside ? `in ${tile.inside}` : face.ship ? 'loose in the hold' : 'on them'}
            {tile.holds ? ` · holds ${tile.holds}` : ''}
          </small>
        </p>
        {counted ? (
          <fieldset aria-label={`How many ${tile.name} ${face.name} has`} className="bags-stepper">
            <button
              type="button"
              className="bags-key"
              aria-label={`One ${tile.name} less`}
              onClick={() => actions.onCount(owner, tile.id, tile.count - 1)}
            >
              <Minus aria-hidden />
            </button>
            <input
              key={tile.count}
              inputMode="numeric"
              className="bags-input"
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
            <button
              type="button"
              className="bags-key"
              aria-label={`One ${tile.name} more`}
              onClick={() => actions.onCount(owner, tile.id, tile.count + 1)}
            >
              <Plus aria-hidden />
            </button>
          </fieldset>
        ) : null}
      </header>

      <div className="bags-give">
        <h3>
          Give
          {counted && tile.count > 1 ? (
            <input
              inputMode="numeric"
              className="bags-input"
              aria-label={`How many ${tile.name} to give, of ${tile.count}`}
              value={some}
              onChange={(event) => setSome(event.target.value.replace(/\D/g, ''))}
            />
          ) : (
            ' '
          )}
          to
        </h3>
        <FaceRow
          faces={others}
          label={(other) => `Give ${face.name}’s ${tile.name} to ${other.name}`}
          onPick={(to) => actions.onHand(owner, tile.id, to, counted ? amount : 1)}
        />
      </div>

      <div className="bags-more">
        {tile.attunes ? (
          <button
            type="button"
            className="bags-key"
            aria-pressed={tile.attuned}
            onClick={() => actions.onAttune(owner, tile.id, !tile.attuned)}
          >
            <Link2 aria-hidden />
            {tile.attuned ? 'Attuned. End it' : 'Attune'}
          </button>
        ) : null}
        {places.length ? (
          <select
            className="bags-key"
            aria-label={`Move ${face.name}’s ${tile.name} to`}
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
          </select>
        ) : null}
        <button
          type="button"
          className="bags-key"
          title="Every logged change to it"
          onClick={() => actions.onHistory(owner, tile.item)}
        >
          <History aria-hidden /> History
        </button>
        <button
          type="button"
          className="bags-key"
          data-danger
          title={tile.holds ? 'Removes it and leaves what it holds' : undefined}
          onClick={() => actions.onRemove(owner, tile.id, 'keep')}
        >
          <Trash2 aria-hidden /> Remove
        </button>
      </div>
    </section>
  )
}
