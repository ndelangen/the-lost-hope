import { ArrowLeft } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { BAG_KINDS } from '#/lib/dm-bag-looks'
import { cn } from '#/lib/utils'

import {
  AddBox,
  CoinField,
  Face,
  ItemPicture,
  ItemTile,
  KindMark,
  type ItemHit,
  type NowActions,
  type NowBag,
} from './bag-parts'

type Props = {
  bags: readonly NowBag[]
  /** The bag that is open; without one, every bag as a card. */
  openOwner: string | undefined
  /** The item whose panel is open. */
  openItem: string | undefined
  /** A find is on: the bags hold only what matches. */
  finding: boolean
  search: ((query: string) => readonly ItemHit[]) | undefined
  onOpenBag: (owner: string | undefined) => void
  onOpenItem: (item: string) => void
  actions: Pick<NowActions, 'onAdd' | 'onCoins'>
}

/** How many pictures a closed bag shows of what is in it. */
const PEEK = 5

/**
 * The bags by owner: one card for each character and the hold, and one bag open at a time as
 * pictures under the kinds they are.
 */
export function NowByBag({
  bags,
  openOwner,
  openItem,
  finding,
  search,
  onOpenBag,
  onOpenItem,
  actions,
}: Props) {
  const open = bags.find((bag) => bag.owner === openOwner)
  if (!open)
    return (
      <ul className="grid grid-cols-2 gap-3 @2xl:grid-cols-3 @5xl:grid-cols-5">
        {bags.map((bag) => (
          <li key={bag.owner}>
            <BagCard bag={bag} finding={finding} onOpen={() => onOpenBag(bag.owner)} />
          </li>
        ))}
      </ul>
    )

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <Button size="sm" variant="ghost" onClick={() => onOpenBag(undefined)}>
          <ArrowLeft aria-hidden className="size-4" /> All bags
        </Button>
        {bags.map((bag) => (
          <button
            key={bag.owner}
            type="button"
            aria-pressed={bag.owner === open.owner}
            aria-label={`Open ${bag.name}’s bag`}
            title={bag.name}
            onClick={() => onOpenBag(bag.owner)}
            className={cn(
              'cursor-pointer rounded-full p-0.5',
              bag.owner === open.owner ? 'ring-primary ring-2' : 'opacity-60 hover:opacity-100',
            )}
          >
            <Face face={bag} className="size-10" />
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Face face={open} className="size-16" />
        <h2 className="text-2xl font-bold">{open.name}</h2>
        {open.coins.length ? (
          <div className="flex flex-wrap gap-2">
            {open.coins.map(({ coin, amount }) => (
              <CoinField
                key={coin}
                coin={coin}
                amount={amount}
                who={open.name}
                onCommit={(typed) => actions.onCoins(open.owner, coin, typed)}
              />
            ))}
          </div>
        ) : null}
        <AddBox
          label={`Add an item to ${open.name}`}
          search={search}
          onPick={(item) => actions.onAdd(open.owner, item)}
        />
      </div>

      {open.kinds.map(({ kind, tiles }) => (
        <section key={kind} aria-label={kind} className="grid gap-1">
          <KindMark kind={kind} count={tiles.length} named />
          <div className="flex flex-wrap gap-1">
            {tiles.map((tile) => (
              <ItemTile
                key={tile.id}
                name={tile.name}
                look={tile.look}
                count={tile.count}
                attuned={tile.attuned}
                container={tile.container}
                active={tile.item === openItem}
                onOpen={() => onOpenItem(tile.item)}
              />
            ))}
          </div>
        </section>
      ))}
      {open.kinds.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          {finding ? 'Nothing here matches.' : 'This bag is empty.'}
        </p>
      ) : null}
    </div>
  )
}

/** A closed bag: whose it is, their gold, how much of each kind, and a few pictures. */
function BagCard({ bag, finding, onOpen }: { bag: NowBag; finding: boolean; onOpen: () => void }) {
  const tiles = bag.kinds.flatMap((group) => group.tiles)
  const gold = bag.coins.find(({ coin }) => coin === 'gp')
  return (
    <button
      type="button"
      data-bag={bag.name}
      aria-label={`Open ${bag.name}’s bag`}
      onClick={onOpen}
      className={cn(
        'border-border bg-card hover:border-primary grid w-full cursor-pointer justify-items-center gap-3 rounded-2xl border-2 px-2 py-5 text-center',
        finding && tiles.length === 0 && 'opacity-40',
      )}
    >
      <Face face={bag} className="size-28 text-3xl" />
      <span className="text-xl leading-none font-bold">{bag.name}</span>
      <span className="text-muted-foreground h-5 text-sm tabular-nums">
        {gold ? `${gold.amount.toLocaleString('en')} gp` : 'The ship’s hold'}
      </span>
      <span className="flex h-5 gap-3">
        {BAG_KINDS.map((kind) => {
          const found = bag.kinds.find((group) => group.kind === kind)
          return found ? <KindMark key={kind} kind={kind} count={found.tiles.length} /> : null
        })}
      </span>
      <span className="flex h-10 items-center gap-1">
        {tiles.slice(0, PEEK).map((tile) => (
          <ItemPicture key={tile.id} look={tile.look} name={tile.name} className="size-10" />
        ))}
        {tiles.length > PEEK ? (
          <span className="text-muted-foreground text-xs">+{tiles.length - PEEK}</span>
        ) : null}
      </span>
    </button>
  )
}
