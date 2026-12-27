import { Backpack, Hand, HandCoins } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { Button } from '#/components/ui/button'
import { Card } from '#/components/ui/card'
import { Input } from '#/components/ui/input'
import { Pill } from '#/components/ui/pill'
import { SegmentedControl, SegmentedControlItem } from '#/components/ui/segmented-control'
import { Select } from '#/components/ui/select'
import {
  tilesByKind,
  tilesIn,
  type BagFace,
  type BagPlace,
  type BagTile,
  type NowBag,
} from '#/lib/dm-bag-looks'
import { COIN_NAMES, ON_YOU, type Coin } from '#/lib/player-sheet'
import { cn } from '#/lib/utils'

import {
  AddBox,
  CoinField,
  Face,
  FaceRow,
  KindMark,
  Slot,
  Well,
  type ItemHit,
  type NowActions,
} from './bag-parts'
import { useItemDrag } from './use-item-drag'

/** One entry of one bag. */
export type Picked = { owner: string; id: string }

type Props = {
  /** The characters' bags and the ships' holds. */
  bags: readonly NowBag[]
  /** The DM's holding area. */
  holding: NowBag
  /** The bag that is open. */
  open: NowBag
  /** How the open bag's slots are grouped. */
  by: 'container' | 'kind'
  /** The entry whose actions are open. */
  picked: Picked | undefined
  /** A find is on: the bags hold only what matches. */
  finding: boolean
  search: (query: string) => readonly ItemHit[]
  /** The picked entry's actions, which stand under the holding area. */
  card: ReactNode
  onOpenBag: (owner: string) => void
  onBy: (by: 'container' | 'kind') => void
  onPick: (picked: Picked) => void
  actions: Pick<NowActions, 'onAdd' | 'onCoins' | 'onHandCoins' | 'onHand' | 'onMove'>
}

/** How many slots a full row holds; a narrow screen shows half of them a row. */
const ROW = 8
const HOLDING_ROW = 4

const wells = (tiles: number, row: number, least = 0) =>
  Math.max(least - tiles, (row - (tiles % row)) % row)

const taking = 'ring-ring ring-2'
const grid = 'grid grid-cols-4 gap-1.5 sm:grid-cols-8'
const label = 'text-muted-foreground flex items-center justify-between text-sm font-semibold'

const GROUPINGS = [
  { by: 'container', name: 'By container', label: 'Group the slots by the container they are in' },
  { by: 'kind', name: 'By kind', label: 'Group the slots by kind' },
] as const

/** A place to drop things: a whole bag by its owner, or one place in it. */
const dropKey = (owner: string, place?: string) => (place ? `${owner}|${place}` : owner)

/**
 * The bags as they are now: the faces to open a bag by, the open bag as slots, and the DM's
 * holding area. The open bag groups its slots by the container they are in, each container a
 * headed grid of its own, or by kind. An item is dragged onto a face or into the holding area to
 * hand it over, and onto a container or into its grid to pack it.
 */
export function BagsNow({
  bags,
  holding,
  open,
  by,
  picked,
  finding,
  search,
  card,
  onOpenBag,
  onBy,
  onPick,
  actions,
}: Props) {
  const drag = useItemDrag((from, to, amount) => {
    const [owner = '', into = ON_YOU] = to.split('|')
    // Another bag takes it as it is handed over: it lands on them.
    if (owner !== from.owner) return actions.onHand(from.owner, from.id, owner, amount)
    if (dropKey(owner, into) !== from.at && into !== from.id) actions.onMove(owner, from.id, into)
  })
  const over = (key: string) => drag.over === key || drag.landed === key
  const slots = (bag: NowBag, tiles: readonly BagTile[]) =>
    tiles.map((tile) => {
      // A container of the open bag takes what is dropped on it.
      const key = tile.container && bag === open ? dropKey(bag.owner, tile.id) : undefined
      return (
        <Slot
          key={tile.id}
          tile={tile}
          active={picked?.owner === bag.owner && picked.id === tile.id}
          lifted={drag.dragging?.owner === bag.owner && drag.dragging.id === tile.id}
          {...(key ? { drop: key, taking: over(key) } : {})}
          onOpen={() => {
            if (!drag.endedDrag()) onPick({ owner: bag.owner, id: tile.id })
          }}
          onPointerDown={(event) =>
            drag.start(event, {
              owner: bag.owner,
              id: tile.id,
              count: tile.single ? 1 : tile.count,
              at: dropKey(bag.owner, tile.place),
            })
          }
        />
      )
    })
  const filled = (bag: NowBag, tiles: readonly BagTile[]) => (
    <div className={grid}>
      {slots(bag, tiles)}
      {Array.from({ length: wells(tiles.length, ROW) }, (_, at) => (
        // A narrow screen's row is half as long, and needs fewer to fill it.
        <Well key={at} wide={at >= wells(tiles.length, ROW / 2)} />
      ))}
    </div>
  )
  // The holding area shows what waits in it; what a waiting container holds comes along unseen.
  const held = tilesIn(holding.tiles, ON_YOU)

  /** A container's own grid, with the containers inside it under it; a find shows them all flat. */
  const inside = (place: BagPlace): ReactNode => {
    const key = dropKey(open.owner, place.id)
    const tiles = tilesIn(open.tiles, place.id)
    return (
      <section
        key={place.id}
        aria-label={`In ${place.name}`}
        data-drop-owner={key}
        className={cn(
          'border-border bg-muted/40 grid gap-2 rounded-lg border p-3',
          over(key) && taking,
        )}
      >
        <h3 className={label}>
          <span className="inline-flex items-center gap-1.5">
            <Backpack aria-hidden className="size-4" /> In {place.name}
          </span>
          <span className="font-normal tabular-nums">
            {tiles.length ? `${tiles.length}${finding ? ' found' : ''}` : 'Empty'}
          </span>
        </h3>
        {tiles.length ? (
          filled(open, tiles)
        ) : (
          <p className="text-muted-foreground text-sm">
            Nothing is in it. Drag something here to pack it.
          </p>
        )}
        {open.places.filter((child) => child.parent === place.id).map(inside)}
      </section>
    )
  }
  const loose = tilesIn(open.tiles, ON_YOU)
  // Under a find a container may show without the one around it.
  const outer = open.places.filter(
    (place) => !open.places.some((around) => around.id === place.parent),
  )

  return (
    <div className="grid gap-3 lg:grid-cols-[5.5rem_minmax(0,1fr)_18rem] lg:items-start">
      <nav aria-label="Bags" className="flex gap-1 overflow-x-auto p-0.5 lg:flex-col">
        {bags.map((bag) => (
          <button
            key={bag.owner}
            type="button"
            {...(bag.missing ? {} : { 'data-drop-owner': dropKey(bag.owner) })}
            aria-pressed={bag.owner === open.owner}
            aria-label={`Open ${bag.name}’s bag`}
            className={cn(
              'relative flex w-[4.75rem] shrink-0 cursor-pointer flex-col items-center gap-1 rounded-xl border p-1.5 text-xs font-semibold lg:w-full',
              bag.owner === open.owner
                ? 'border-primary bg-primary/10'
                : 'text-muted-foreground hover:bg-accent border-transparent',
              over(dropKey(bag.owner)) && taking,
            )}
            onClick={() => onOpenBag(bag.owner)}
          >
            <Face face={bag} className={cn('size-12', bag.missing && 'opacity-50')} />
            <span className="w-full truncate text-center">{bag.name}</span>
            {bag.missing ? <span className="font-normal">No sheet</span> : null}
            {finding && bag.tiles.length ? (
              <Pill className="absolute top-0.5 right-0.5 px-1.5">{bag.tiles.length}</Pill>
            ) : null}
          </button>
        ))}
      </nav>

      <section aria-label={`${open.name}’s bag`} key={open.owner}>
        <Card
          {...(open.missing ? {} : { 'data-drop-owner': dropKey(open.owner, ON_YOU) })}
          className={cn('grid gap-3 p-4', over(dropKey(open.owner, ON_YOU)) && taking)}
        >
          <header className="flex flex-wrap items-center gap-3">
            <Face face={open} className="size-12" />
            <h2 className="text-lg leading-none font-semibold">{open.name}</h2>
            {open.missing ? null : (
              <>
                {open.coins.length ? (
                  <Purse
                    bag={open}
                    others={bags.filter((bag) => bag.coins.length && bag.owner !== open.owner)}
                    actions={actions}
                  />
                ) : (
                  <p className="text-muted-foreground text-sm">The ship’s hold</p>
                )}
                <div className="sm:ml-auto">
                  <AddBox
                    label={`Add an item to ${open.name}`}
                    search={search}
                    onPick={(item) => actions.onAdd(open.owner, item)}
                  />
                </div>
              </>
            )}
          </header>

          {open.missing ? (
            <p className="text-sm">
              {open.name} has no sheet in the store yet, so there is no bag to show or to give to.
              The sheet is made the first time it is opened on Play.
            </p>
          ) : null}

          {open.missing ? null : (
            <SegmentedControl className="w-fit">
              {GROUPINGS.map((grouping) => (
                <SegmentedControlItem
                  key={grouping.by}
                  active={by === grouping.by}
                  onClick={() => onBy(grouping.by)}
                  label={grouping.label}
                  className="h-7 px-2.5 text-xs"
                >
                  {grouping.name}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          )}

          {by === 'kind' ? (
            tilesByKind(open.tiles).map(({ kind, tiles }) => (
              <section key={kind} className="grid gap-1.5">
                <h3 className={label}>
                  <KindMark kind={kind} />
                  <span className="tabular-nums">{tiles.length}</span>
                </h3>
                {filled(open, tiles)}
              </section>
            ))
          ) : (
            <>
              {loose.length ? (
                <section className="grid gap-1.5">
                  <h3 className={label}>
                    {open.ship ? 'Loose in the hold' : `On ${open.name}`}
                    <span className="tabular-nums">{loose.length}</span>
                  </h3>
                  {filled(open, loose)}
                </section>
              ) : null}
              {outer.map(inside)}
            </>
          )}
          {!open.missing && open.tiles.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              {finding ? 'Nothing here matches.' : 'This bag is empty.'}
            </p>
          ) : null}
        </Card>
      </section>

      <aside className="grid gap-3 lg:sticky lg:top-4">
        <section aria-label="Holding area">
          <Card
            data-drop-owner={dropKey(holding.owner, ON_YOU)}
            className={cn('grid gap-2 p-3', over(dropKey(holding.owner, ON_YOU)) && taking)}
          >
            <h2 className="flex items-center gap-1.5 text-sm font-semibold">
              <Hand aria-hidden className="size-4" /> Holding area
              <span className="text-muted-foreground ml-auto font-normal tabular-nums">
                {held.length || ''}
              </span>
            </h2>
            <div className="grid grid-cols-4 gap-1.5">
              {slots(holding, held)}
              {Array.from({ length: wells(held.length, HOLDING_ROW, 2 * HOLDING_ROW) }, (_, at) => (
                <Well key={at} />
              ))}
            </div>
            <p className="text-muted-foreground text-xs">
              {finding && held.length === 0
                ? 'Nothing here matches.'
                : 'Only you see this. Drag an item here to take it out of a bag, and from here onto a face or into the open bag. A container comes with what is in it.'}
            </p>
          </Card>
        </section>
        {card}
      </aside>

      <div
        ref={drag.ghost}
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-50 hidden rounded-lg shadow-lg data-[on]:block"
      />
    </div>
  )
}

/** A character's purse to type over, and a way to hand coins to another character. */
function Purse({
  bag,
  others,
  actions,
}: {
  bag: NowBag
  /** The other characters with a purse. */
  others: readonly BagFace[]
  actions: Pick<NowActions, 'onCoins' | 'onHandCoins'>
}) {
  const [handing, setHanding] = useState(false)
  const [amount, setAmount] = useState('')
  const [coin, setCoin] = useState<Coin>('gp')
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {bag.coins.map((purse) => (
          <CoinField
            key={purse.coin}
            coin={purse.coin}
            amount={purse.amount}
            who={bag.name}
            onCommit={(typed) => actions.onCoins(bag.owner, purse.coin, typed)}
          />
        ))}
        {others.length ? (
          <Button size="sm" aria-expanded={handing} onClick={() => setHanding(!handing)}>
            <HandCoins aria-hidden className="size-3.5" /> Hand over
          </Button>
        ) : null}
      </div>
      {handing ? (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Input
            inputMode="numeric"
            className="h-8 w-24 px-2 text-right tabular-nums"
            aria-label={`How many of ${bag.name}’s coins to hand over`}
            placeholder="How many"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
          <Select
            className="h-8"
            aria-label="Which coins"
            value={coin}
            onChange={(event) => {
              const picked = bag.coins.find((purse) => purse.coin === event.target.value)
              if (picked) setCoin(picked.coin)
            }}
          >
            {bag.coins.map((purse) => (
              <option key={purse.coin} value={purse.coin}>
                {COIN_NAMES[purse.coin].toLowerCase()}
              </option>
            ))}
          </Select>
          to
          <FaceRow
            faces={others}
            label={(other) => `Hand ${bag.name}’s coins to ${other.name}`}
            onPick={(to) => {
              actions.onHandCoins(bag.owner, to, coin, amount)
              setAmount('')
            }}
          />
        </div>
      ) : null}
    </div>
  )
}
