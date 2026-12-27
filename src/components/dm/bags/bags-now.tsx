import { Hand, HandCoins } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { Button } from '#/components/ui/button'
import { Card } from '#/components/ui/card'
import { Input } from '#/components/ui/input'
import { Pill } from '#/components/ui/pill'
import { Select } from '#/components/ui/select'
import type { BagFace, BagTile, NowBag } from '#/lib/dm-bag-looks'
import { COIN_NAMES, type Coin } from '#/lib/player-sheet'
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
  /** The entry whose actions are open. */
  picked: Picked | undefined
  /** A find is on: the bags hold only what matches. */
  finding: boolean
  search: (query: string) => readonly ItemHit[]
  /** The picked entry's actions, which stand under the holding area. */
  card: ReactNode
  onOpenBag: (owner: string) => void
  onPick: (picked: Picked) => void
  actions: Pick<NowActions, 'onAdd' | 'onCoins' | 'onHandCoins' | 'onHand'>
}

/** How many slots a full row holds; a narrow screen shows half of them a row. */
const ROW = 8
const HOLDING_ROW = 4

const wells = (tiles: number, row: number, least = 0) =>
  Math.max(least - tiles, (row - (tiles % row)) % row)

const taking = 'ring-ring ring-2'

/**
 * The bags as they are now: the faces to open a bag by, the open bag as slots by kind, and the
 * DM's holding area. An item is dragged onto a face, into the open bag or into the holding area
 * to hand it over.
 */
export function BagsNow({
  bags,
  holding,
  open,
  picked,
  finding,
  search,
  card,
  onOpenBag,
  onPick,
  actions,
}: Props) {
  const drag = useItemDrag((from, to, amount) => actions.onHand(from.owner, from.id, to, amount))
  const slots = (bag: NowBag, tiles: readonly BagTile[]) =>
    tiles.map((tile) => (
      <Slot
        key={tile.id}
        tile={tile}
        active={picked?.owner === bag.owner && picked.id === tile.id}
        lifted={drag.dragging?.owner === bag.owner && drag.dragging.id === tile.id}
        onOpen={() => {
          if (!drag.endedDrag()) onPick({ owner: bag.owner, id: tile.id })
        }}
        onPointerDown={(event) =>
          drag.start(event, {
            owner: bag.owner,
            id: tile.id,
            count: tile.single ? 1 : tile.count,
          })
        }
      />
    ))
  const held = holding.kinds.flatMap((group) => group.tiles)

  return (
    <div className="grid gap-3 lg:grid-cols-[5.5rem_minmax(0,1fr)_18rem] lg:items-start">
      <nav aria-label="Bags" className="flex gap-1 overflow-x-auto p-0.5 lg:flex-col">
        {bags.map((bag) => {
          const found = bag.kinds.reduce((sum, group) => sum + group.tiles.length, 0)
          return (
            <button
              key={bag.owner}
              type="button"
              {...(bag.missing ? {} : { 'data-drop-owner': bag.owner })}
              aria-pressed={bag.owner === open.owner}
              aria-label={`Open ${bag.name}’s bag`}
              className={cn(
                'relative flex w-[4.75rem] shrink-0 cursor-pointer flex-col items-center gap-1 rounded-xl border p-1.5 text-xs font-semibold lg:w-full',
                bag.owner === open.owner
                  ? 'border-primary bg-primary/10'
                  : 'text-muted-foreground hover:bg-accent border-transparent',
                (drag.over === bag.owner || drag.landed === bag.owner) && taking,
              )}
              onClick={() => onOpenBag(bag.owner)}
            >
              <Face face={bag} className={cn('size-12', bag.missing && 'opacity-50')} />
              <span className="w-full truncate text-center">{bag.name}</span>
              {bag.missing ? <span className="font-normal">No sheet</span> : null}
              {finding && found ? (
                <Pill className="absolute top-0.5 right-0.5 px-1.5">{found}</Pill>
              ) : null}
            </button>
          )
        })}
      </nav>

      <section aria-label={`${open.name}’s bag`} key={open.owner}>
        <Card
          {...(open.missing ? {} : { 'data-drop-owner': open.owner })}
          className={cn('grid gap-3 p-4', drag.over === open.owner && taking)}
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
          ) : (
            open.kinds.map(({ kind, tiles }) => (
              <section key={kind} className="grid gap-1.5">
                <h3 className="text-muted-foreground flex items-center justify-between text-sm font-semibold">
                  <KindMark kind={kind} />
                  <span className="tabular-nums">{tiles.length}</span>
                </h3>
                <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
                  {slots(open, tiles)}
                  {Array.from({ length: wells(tiles.length, ROW) }, (_, at) => (
                    // A narrow screen's row is half as long, and needs fewer to fill it.
                    <Well key={at} wide={at >= wells(tiles.length, ROW / 2)} />
                  ))}
                </div>
              </section>
            ))
          )}
          {!open.missing && open.kinds.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              {finding ? 'Nothing here matches.' : 'This bag is empty.'}
            </p>
          ) : null}
        </Card>
      </section>

      <aside className="grid gap-3 lg:sticky lg:top-4">
        <section aria-label="Holding area">
          <Card
            data-drop-owner={holding.owner}
            className={cn(
              'grid gap-2 p-3',
              (drag.over === holding.owner || drag.landed === holding.owner) && taking,
            )}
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
                : 'Only you see this. Drag an item here to take it out of a bag, and from here onto a face or into the open bag.'}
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
