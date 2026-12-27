import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'

import { BAG_KINDS } from '#/lib/dm-bag-looks'

import {
  AddBox,
  CoinField,
  Face,
  ItemPicture,
  KindMark,
  Slot,
  type ItemHit,
  type NowActions,
  type NowBag,
} from './bag-parts'
import { useItemDrag } from './use-item-drag'

type Props = {
  bags: readonly NowBag[]
  /** The bag that is open; without one, every bag as a card. */
  openOwner: string | undefined
  /** The item whose detail is open. */
  openItem: string | undefined
  /** A find is on: the bags hold only what matches. */
  finding: boolean
  search: ((query: string) => readonly ItemHit[]) | undefined
  /** The open item's detail, which stands beside the open bag. */
  detail: ReactNode
  onOpenBag: (owner: string | undefined) => void
  onOpenItem: (item: string) => void
  actions: Pick<NowActions, 'onAdd' | 'onCoins' | 'onHand'>
}

/** How many pictures a closed bag shows of what is in it. */
const PEEK = 5
/** How many slots a row holds where a look lays them out in rows of wells. */
const ROW = 8
/** How long after the one before it each card or slot arrives, in milliseconds. */
const STAGGER = 14

/**
 * The bags by owner: one card for each character and the hold, and one bag open at a time with
 * the party's faces beside it, to open another bag or to drag an item onto.
 */
export function NowByBag({
  bags,
  openOwner,
  openItem,
  finding,
  search,
  detail,
  onOpenBag,
  onOpenItem,
  actions,
}: Props) {
  const open = bags.find((bag) => bag.owner === openOwner)
  const drag = useItemDrag((from, to) => {
    const tile = bags
      .find((bag) => bag.owner === from.owner)
      ?.kinds.flatMap((group) => group.tiles)
      .find((candidate) => candidate.id === from.id)
    if (tile) actions.onHand(from.owner, from.id, to, tile.count)
  })

  if (!open)
    return (
      <ul className="bags-party">
        {bags.map((bag, index) => (
          <li key={bag.owner} style={{ animationDelay: `${index * STAGGER}ms` }}>
            <BagCard bag={bag} finding={finding} onOpen={() => onOpenBag(bag.owner)} />
          </li>
        ))}
      </ul>
    )

  /** How many slots come before each kind's, for the order they arrive in. */
  const before = open.kinds.map((_, at) =>
    open.kinds.slice(0, at).reduce((sum, group) => sum + group.tiles.length, 0),
  )
  return (
    <div className="bags-open" data-dragging={drag.dragging ? '' : undefined}>
      <nav className="bags-rail" aria-label="Bags">
        <button type="button" className="bags-back" onClick={() => onOpenBag(undefined)}>
          <ArrowLeft aria-hidden /> All bags
        </button>
        {bags.map((bag) => (
          <button
            key={bag.owner}
            type="button"
            className="bags-rail-face"
            data-drop-owner={bag.owner}
            data-over={drag.over === bag.owner || undefined}
            data-landed={drag.landed === bag.owner || undefined}
            aria-pressed={bag.owner === open.owner}
            aria-label={`Open ${bag.name}’s bag`}
            onClick={() => onOpenBag(bag.owner)}
          >
            <Face face={bag} />
            <span className="bags-rail-name">{bag.name}</span>
            <span className="bags-rail-give" aria-hidden>
              Give to {bag.name}
            </span>
          </button>
        ))}
      </nav>

      <section className="bags-satchel" key={open.owner} aria-label={`${open.name}’s bag`}>
        <header className="bags-satchel-head">
          <Face face={open} />
          <h2>{open.name}</h2>
          {open.coins.length ? (
            <div className="bags-purse">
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
          ) : (
            <p className="bags-quiet">The ship’s hold</p>
          )}
          <AddBox
            label={`Add an item to ${open.name}`}
            search={search}
            onPick={(item) => actions.onAdd(open.owner, item)}
          />
        </header>

        {open.kinds.map(({ kind, tiles }, shelf) => (
          <section key={kind} className="bags-shelf" data-kind={kind}>
            <h3 className="bags-shelf-head">
              <KindMark kind={kind} named />
              <i aria-hidden />
              <span>{tiles.length}</span>
            </h3>
            <div className="bags-grid">
              {tiles.map((tile, at) => (
                <Slot
                  key={tile.id}
                  tile={tile}
                  delay={((before[shelf] ?? 0) + at) * STAGGER}
                  active={tile.item === openItem}
                  lifted={drag.dragging?.id === tile.id}
                  onOpen={() => {
                    if (!drag.endedDrag()) onOpenItem(tile.item)
                  }}
                  onPointerDown={(event) => drag.start(event, { owner: open.owner, id: tile.id })}
                />
              ))}
              {Array.from({ length: (ROW - (tiles.length % ROW)) % ROW }, (_, at) => (
                <i key={at} className="bags-well" aria-hidden />
              ))}
            </div>
          </section>
        ))}
        {open.kinds.length === 0 ? (
          <p className="bags-quiet">{finding ? 'Nothing here matches.' : 'This bag is empty.'}</p>
        ) : null}
      </section>

      <aside className="bags-detail">
        {detail ?? (
          <p className="bags-hint">Pick an item to see it. Drag one onto a face to hand it over.</p>
        )}
      </aside>
      <div ref={drag.ghost} className="bags-ghost" aria-hidden />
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
      className="bags-card"
      data-bag={bag.name}
      data-dim={(finding && tiles.length === 0) || undefined}
      aria-label={`Open ${bag.name}’s bag`}
      onClick={onOpen}
    >
      <Face face={bag} />
      <span className="bags-card-name">{bag.name}</span>
      <span className="bags-card-purse" data-coin={gold ? 'gp' : undefined}>
        {gold ? (
          <>
            <i aria-hidden />
            {gold.amount.toLocaleString('en')} gp
          </>
        ) : (
          'The ship’s hold'
        )}
      </span>
      <span className="bags-card-kinds">
        {BAG_KINDS.map((kind) => {
          const found = bag.kinds.find((group) => group.kind === kind)
          return found ? <KindMark key={kind} kind={kind} count={found.tiles.length} /> : null
        })}
      </span>
      <span className="bags-card-peek">
        {tiles.slice(0, PEEK).map((tile) => (
          <ItemPicture key={tile.id} look={tile.look} name={tile.name} />
        ))}
        {tiles.length > PEEK ? <small>+{tiles.length - PEEK}</small> : null}
      </span>
    </button>
  )
}
