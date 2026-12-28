import { Backpack, ChevronDown, Hand, HandCoins, Plus, Users } from 'lucide-react'
import { useCallback, useRef, useState, type PointerEvent, type ReactNode } from 'react'

import { Button } from '#/components/ui/button'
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

/** How the slots are grouped: in each bag by container or by kind, or the whole party by kind. */
export type Grouping = 'container' | 'kind' | 'party'

type Props = {
  /** The characters' bags and the ships' holds. */
  bags: readonly NowBag[]
  /** The DM's holding area. */
  holding: NowBag
  /** The bags that are switched on, by owner. */
  shown: readonly string[]
  by: Grouping
  /** The entry whose actions are open. */
  picked: Picked | undefined
  /** A find is on: the bags hold only what matches, and a bag without a match drops out. */
  finding: boolean
  search: (query: string) => readonly ItemHit[]
  /** The picked entry's actions, which stand under the holding area. */
  card: ReactNode
  /** Switches bags on; `undefined` is all of them. */
  onShow: (owners: readonly string[] | undefined) => void
  onBy: (by: Grouping) => void
  onPick: (picked: Picked) => void
  actions: Pick<NowActions, 'onAdd' | 'onCoins' | 'onHandCoins' | 'onHand' | 'onMove'>
}

/** The holding area's row, which empty slots fill out so there is somewhere to drop. */
const HOLDING_ROW = 4

const taking = 'ring-ring ring-2 ring-offset-4 ring-offset-background'
// Eight a row, but never so small that a count covers the picture.
const grid =
  'grid grid-cols-4 gap-1.5 sm:grid-cols-8 lg:grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))] xl:grid-cols-8'
const label = 'text-muted-foreground flex items-center justify-between text-sm font-semibold'

const GROUPINGS = [
  { by: 'container', name: 'By container', label: 'Each bag’s slots by the container they are in' },
  { by: 'kind', name: 'By kind', label: 'Each bag’s slots by kind' },
  { by: 'party', name: 'Party by kind', label: 'Everyone’s slots together by kind' },
] as const

/** A place to drop things: a whole bag by its owner, or one place in it. */
const dropKey = (owner: string, place?: string) => (place ? `${owner}|${place}` : owner)

const things = (count: number) => `${count} ${count === 1 ? 'thing' : 'things'}`

/**
 * The bags as they are now: the faces that switch bags on and off, the bags that are on as
 * sections of slots, and the DM's holding area. A bag groups its slots by the container they are
 * in or by kind, or the whole party's stand together by kind. An item is dragged onto a face, into
 * another bag or the holding area to hand it over, and onto a container or its slots to pack it.
 */
export function BagsNow({
  bags,
  holding,
  shown,
  by,
  picked,
  finding,
  search,
  card,
  onShow,
  onBy,
  onPick,
  actions,
}: Props) {
  // A hold is long: beside other bags it starts folded, so it doesn't bury the characters.
  const [folded, setFolded] = useState<ReadonlySet<string>>(
    () => new Set(bags.filter((bag) => bag.ship).map((bag) => bag.owner)),
  )
  const drag = useItemDrag((from, to, amount) => {
    const [owner = '', into] = to.split('|')
    if (owner !== from.owner) return actions.onHand(from.owner, from.id, owner, amount, into)
    if (into !== from.id)
      actions.onMove(owner, from.id, into ?? ON_YOU, amount < from.count ? amount : undefined)
  })
  // The slots keep the same handlers from render to render, so only a changed slot draws again.
  const latest = useRef({ by, onPick })
  latest.current = { by, onPick }
  const { start, endedDrag } = drag
  const openSlot = useCallback(
    (owner: string, tile: BagTile) => {
      if (!endedDrag()) latest.current.onPick({ owner, id: tile.id })
    },
    [endedDrag],
  )
  const pressSlot = useCallback(
    (event: PointerEvent<HTMLElement>, owner: string, tile: BagTile) => {
      const loose = tile.place === ON_YOU
      start(event, {
        owner,
        id: tile.id,
        count: tile.single ? 1 : tile.count,
        stays: [
          dropKey(owner, tile.place),
          // A container can't go into itself.
          ...(tile.container ? [dropKey(owner, tile.id)] : []),
          // What is on its owner stays there when dropped on their face.
          ...(loose ? [dropKey(owner)] : []),
          // Only the grouping by container shows where things are, so only there a drop on the
          // bag or its face takes a thing out of its container.
          ...(latest.current.by === 'container' ? [] : [dropKey(owner), dropKey(owner, ON_YOU)]),
        ],
      })
    },
    [start],
  )
  const over = (key: string) => drag.over === key || drag.landed === key

  const everyone = bags.every((bag) => shown.includes(bag.owner))
  const on = bags.filter((bag) => shown.includes(bag.owner))
  const visible = finding ? on.filter((bag) => bag.tiles.length) : on
  /** Matches of a find in bags that are switched off. */
  const elsewhere = finding
    ? bags
        .filter((bag) => !shown.includes(bag.owner))
        .reduce((sum, bag) => sum + bag.tiles.length, 0)
    : 0
  /** From everyone, a press shows that bag alone; after that it adds a bag or takes one away. */
  const toggle = (owner: string) => {
    const next = everyone
      ? [owner]
      : shown.includes(owner)
        ? shown.filter((other) => other !== owner)
        : [...shown, owner]
    onShow(next.length === 0 || next.length === bags.length ? undefined : next)
  }

  const slot = (bag: NowBag, tile: BagTile, holder?: BagFace) => {
    // A container takes what is dropped on it.
    const key = tile.container && !bag.holding ? dropKey(bag.owner, tile.id) : undefined
    return (
      <Slot
        key={`${bag.owner}:${tile.id}`}
        owner={bag.owner}
        tile={tile}
        active={picked?.owner === bag.owner && picked.id === tile.id}
        lifted={drag.dragging?.owner === bag.owner && drag.dragging.id === tile.id}
        {...(holder ? { holder } : {})}
        {...(key ? { drop: key, taking: over(key) } : {})}
        onOpen={openSlot}
        onPointerDown={pressSlot}
      />
    )
  }
  const filled = (slots: readonly ReactNode[]) => <div className={grid}>{slots}</div>
  const byKind = (tiles: readonly BagTile[], slotOf: (tile: BagTile) => ReactNode) =>
    tilesByKind(tiles).map((group) => (
      <section key={group.kind} className="grid gap-1.5">
        <h3 className={label}>
          <KindMark kind={group.kind} />
          <span className="font-normal tabular-nums">{group.tiles.length}</span>
        </h3>
        {filled(group.tiles.map(slotOf))}
      </section>
    ))

  /** A container as a heading over its slots; the containers inside it stand under it, indented. */
  const inside = (bag: NowBag, place: BagPlace): ReactNode => {
    const key = dropKey(bag.owner, place.id)
    const tiles = tilesIn(bag.tiles, place.id)
    const deeper = bag.places.filter((child) => child.parent === place.id)
    return (
      <section
        key={place.id}
        aria-label={`In ${place.name}`}
        data-drop-owner={key}
        className={cn('grid gap-1.5 rounded-lg', over(key) && taking)}
      >
        <h3 className={label}>
          <span className="inline-flex items-center gap-1.5">
            <Backpack aria-hidden className="size-4" /> In {place.name}
          </span>
          <span className="font-normal tabular-nums">
            {tiles.length ? `${tiles.length}${finding ? ' found' : ''}` : 'Empty'}
          </span>
        </h3>
        {tiles.length ? filled(tiles.map((tile) => slot(bag, tile))) : null}
        {deeper.length ? (
          <div className="border-border ml-1.5 grid gap-3 border-l pl-3">
            {deeper.map((child) => inside(bag, child))}
          </div>
        ) : null}
      </section>
    )
  }
  const byContainer = (bag: NowBag) => {
    const loose = tilesIn(bag.tiles, ON_YOU)
    // Under a find a container may show without the one around it.
    const outer = bag.places.filter(
      (place) => !bag.places.some((around) => around.id === place.parent),
    )
    return (
      <>
        {loose.length ? (
          <section className="grid gap-1.5">
            <h3 className={label}>
              {bag.ship ? 'Loose in the hold' : `On ${bag.name}`}
              <span className="font-normal tabular-nums">{loose.length}</span>
            </h3>
            {filled(loose.map((tile) => slot(bag, tile)))}
          </section>
        ) : null}
        {outer.map((place) => inside(bag, place))}
      </>
    )
  }

  const whose = new Map(visible.flatMap((bag) => bag.tiles.map((tile) => [tile, bag] as const)))
  // The holding area shows what waits in it; what a waiting container holds comes along unseen.
  // A search shows a match wherever it waits, also inside a waiting container.
  const held = finding ? holding.tiles : tilesIn(holding.tiles, ON_YOU)
  const holdingKey = dropKey(holding.owner, ON_YOU)
  const quiet = 'text-muted-foreground text-sm'

  return (
    <div className="grid gap-x-5 gap-y-4 lg:grid-cols-[5rem_minmax(0,1fr)_17rem] lg:items-start">
      <nav
        aria-label="Whose bags show"
        className="flex gap-1 overflow-x-auto p-1 lg:sticky lg:top-[4.5rem] lg:flex-col"
      >
        <button
          type="button"
          aria-pressed={everyone}
          className={cn(
            'hover:bg-accent flex w-[4.5rem] shrink-0 cursor-pointer flex-col items-center gap-1 rounded-xl p-1.5 text-xs font-semibold lg:w-full',
            !everyone && 'text-muted-foreground',
          )}
          onClick={() => onShow(undefined)}
        >
          <span className="bg-muted flex size-12 items-center justify-center rounded-full">
            <Users aria-hidden className="size-5" />
          </span>
          Everyone
        </button>
        {bags.map((bag) => {
          const pressed = !everyone && shown.includes(bag.owner)
          return (
            <button
              key={bag.owner}
              type="button"
              {...(bag.missing ? {} : { 'data-drop-owner': dropKey(bag.owner) })}
              aria-pressed={pressed}
              aria-label={
                everyone
                  ? `Show only ${bag.name}’s bag`
                  : `${pressed ? 'Hide' : 'Also show'} ${bag.name}’s bag`
              }
              className={cn(
                'hover:bg-accent relative flex w-[4.5rem] shrink-0 cursor-pointer flex-col items-center gap-1 rounded-xl p-1.5 text-xs font-semibold lg:w-full',
                pressed && 'bg-accent',
                !everyone && !pressed && 'text-muted-foreground opacity-60',
                over(dropKey(bag.owner)) && 'ring-ring ring-2',
              )}
              onClick={() => toggle(bag.owner)}
            >
              <Face face={bag} className={cn('size-12', bag.missing && 'opacity-50')} />
              <span className="w-full truncate text-center">{bag.name}</span>
              {bag.missing ? <span className="font-normal">No sheet</span> : null}
              {finding && bag.tiles.length ? (
                <Pill className="absolute top-0.5 right-0.5 px-1.5">{bag.tiles.length}</Pill>
              ) : null}
            </button>
          )
        })}
      </nav>

      <div className="grid gap-5">
        <SegmentedControl className="w-fit border-0 bg-transparent p-0">
          {GROUPINGS.map((grouping) => (
            <SegmentedControlItem
              key={grouping.by}
              active={by === grouping.by}
              onClick={() => onBy(grouping.by)}
              label={grouping.label}
              className={cn('h-7 px-2.5 text-xs', by === grouping.by && 'bg-accent shadow-none')}
            >
              {grouping.name}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>

        {elsewhere ? (
          <p className={quiet}>
            {elsewhere} more in bags that are switched off.{' '}
            <button
              type="button"
              className="text-foreground cursor-pointer font-semibold underline underline-offset-2"
              onClick={() => onShow(undefined)}
            >
              Show everyone
            </button>
          </p>
        ) : null}
        {visible.length === 0 ? null : by === 'party' ? (
          <section aria-label="The party’s things by kind" className="grid gap-4">
            {byKind([...whose.keys()], (tile) => {
              const bag = whose.get(tile)
              return bag ? slot(bag, tile, bag) : null
            })}
            {whose.size === 0 ? <p className={quiet}>These bags are empty.</p> : null}
          </section>
        ) : (
          visible.map((bag, index) => {
            const key = dropKey(bag.owner, ON_YOU)
            const closed = folded.has(bag.owner) && visible.length > 1 && !finding
            return (
              <BagSection
                key={bag.owner}
                bag={bag}
                first={index === 0}
                taking={over(key)}
                {...(bag.missing ? {} : { drop: key })}
                summary={finding ? `${bag.tiles.length} found` : things(bag.tiles.length)}
                {...(visible.length > 1 && !finding
                  ? {
                      folded: closed,
                      onFold: () =>
                        setFolded((before) => {
                          const next = new Set(before)
                          if (!next.delete(bag.owner)) next.add(bag.owner)
                          return next
                        }),
                    }
                  : {})}
                others={bags.filter((other) => other.coins.length && other.owner !== bag.owner)}
                search={search}
                actions={actions}
              >
                {closed ? null : bag.missing ? (
                  <p className="text-sm">
                    {bag.name} has no sheet in the store yet, so there is no bag to show or to give
                    to. The sheet is made the first time it is opened on Play.
                  </p>
                ) : bag.tiles.length === 0 ? (
                  <p className={quiet}>This bag is empty.</p>
                ) : by === 'kind' ? (
                  byKind(bag.tiles, (tile) => slot(bag, tile))
                ) : (
                  byContainer(bag)
                )}
              </BagSection>
            )
          })
        )}
      </div>

      <aside className="lg:border-border grid gap-4 lg:sticky lg:top-[4.5rem] lg:border-l lg:pl-5">
        <section
          aria-label="Holding area"
          data-bag={holding.owner}
          tabIndex={-1}
          data-drop-owner={holdingKey}
          className={cn('grid gap-2 rounded-lg outline-none', over(holdingKey) && taking)}
        >
          <h2 className="flex items-center gap-1.5 text-sm font-semibold">
            <Hand aria-hidden className="size-4" /> Holding area
            <span className="text-muted-foreground ml-auto font-normal tabular-nums">
              {held.length || ''}
            </span>
          </h2>
          <div className="grid grid-cols-4 gap-1.5">
            {held.map((tile) => slot(holding, tile))}
            {Array.from(
              {
                length:
                  (HOLDING_ROW - (held.length % HOLDING_ROW)) % HOLDING_ROW ||
                  (held.length ? 0 : HOLDING_ROW),
              },
              (_, at) => (
                <Well key={at} />
              ),
            )}
          </div>
          {finding ? null : (
            <p className="text-muted-foreground text-xs">
              Only you see this. Drag an item here to take it out of a bag, and from here onto a
              face or into a bag. A container comes with what is in it.
            </p>
          )}
        </section>
        {card ? <div className="lg:border-border lg:border-t lg:pt-4">{card}</div> : null}
      </aside>

      <div
        ref={drag.ghost}
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-50 hidden rounded-lg shadow-lg data-[on]:block"
      />
    </div>
  )
}

/**
 * One bag as a section of the page: its face and name, which fold it, its purse and the way to
 * add an item, over its slots.
 */
function BagSection({
  bag,
  first,
  drop,
  taking: takes,
  summary,
  folded,
  onFold,
  others,
  search,
  actions,
  children,
}: {
  bag: NowBag
  /** No rule stands over the first bag. */
  first: boolean
  /** The bag's key as a place to drop things onto its owner. */
  drop?: string
  /** Something carried is over it and would land on its owner. */
  taking: boolean
  /** How much is in it, in a few words. */
  summary: string
  folded?: boolean
  /** Folds the bag or opens it, where there are others beside it. */
  onFold?: () => void
  /** The other characters with a purse. */
  others: readonly BagFace[]
  search: (query: string) => readonly ItemHit[]
  actions: Pick<NowActions, 'onAdd' | 'onCoins' | 'onHandCoins'>
  children: ReactNode
}) {
  const [purse, setPurse] = useState(false)
  const [adding, setAdding] = useState(false)
  const coins = bag.coins.filter((held) => held.amount)
  const title = (
    <>
      <Face face={bag} className="size-9" />
      {bag.name}
    </>
  )
  return (
    <section
      aria-label={`${bag.name}’s bag`}
      data-bag={bag.owner}
      tabIndex={-1}
      {...(drop ? { 'data-drop-owner': drop } : {})}
      className={cn(
        'grid gap-3 outline-none',
        !first && 'border-border border-t pt-5',
        takes && taking,
      )}
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 className="text-lg leading-none font-semibold">
          {onFold ? (
            <button
              type="button"
              aria-expanded={!folded}
              className="flex cursor-pointer items-center gap-2"
              onClick={onFold}
            >
              {title}
              <ChevronDown
                aria-hidden
                className={cn(
                  'text-muted-foreground size-4 transition-transform',
                  folded && '-rotate-90',
                )}
              />
            </button>
          ) : (
            <span className="flex items-center gap-2">{title}</span>
          )}
        </h2>
        {bag.missing ? null : (
          <>
            <span className="text-muted-foreground text-sm tabular-nums">{summary}</span>
            {bag.coins.length ? (
              <button
                type="button"
                aria-expanded={purse}
                title={`Change ${bag.name}’s coins, or hand some over`}
                className="text-muted-foreground hover:text-foreground flex cursor-pointer items-center gap-1 text-sm tabular-nums"
                onClick={() => setPurse(!purse)}
              >
                <HandCoins aria-hidden className="size-3.5" />
                {coins.length
                  ? coins
                      .map((held) => `${held.amount.toLocaleString('en')} ${held.coin}`)
                      .join(' · ')
                  : 'No coins'}
              </button>
            ) : null}
            <Button
              size="sm"
              variant="ghost"
              className="ml-auto"
              aria-expanded={adding}
              aria-label={`Add an item to ${bag.name}`}
              onClick={() => setAdding(!adding)}
            >
              <Plus aria-hidden className="size-3.5" /> Add
            </Button>
          </>
        )}
      </header>
      {purse ? <Purse bag={bag} others={others} actions={actions} /> : null}
      {adding ? (
        <AddBox
          label={`Find an item for ${bag.name}`}
          search={search}
          onPick={(item) => actions.onAdd(bag.owner, item)}
        />
      ) : null}
      {children}
    </section>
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
          <Button
            size="sm"
            variant="ghost"
            aria-expanded={handing}
            onClick={() => setHanding(!handing)}
          >
            Hand over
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
