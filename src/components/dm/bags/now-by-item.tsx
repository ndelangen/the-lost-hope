import { useState } from 'react'

import { BAG_KINDS, type BagKind, type ShelfItem } from '#/lib/dm-bag-looks'
import { cn } from '#/lib/utils'

import {
  AddBox,
  CoinField,
  Face,
  ItemTile,
  KindMark,
  type ItemHit,
  type NowActions,
  type NowBag,
} from './bag-parts'

type Props = {
  bags: readonly NowBag[]
  /** Every bag's items by kind, or only the picked bag's. */
  shelves: readonly { kind: BagKind; items: ShelfItem[] }[]
  /** The bag the shelves are narrowed to. */
  owner: string | undefined
  openItem: string | undefined
  /** A find is on: every kind shows what matches. */
  finding: boolean
  search: ((query: string) => readonly ItemHit[]) | undefined
  onPickOwner: (owner: string | undefined) => void
  onOpenItem: (item: string) => void
  actions: Pick<NowActions, 'onAdd' | 'onCoins'>
}

/**
 * The bags by item: one kind of thing at a time across every bag, each item once with the faces
 * of who has it.
 */
export function NowByItem({
  bags,
  shelves,
  owner,
  openItem,
  finding,
  search,
  onPickOwner,
  onOpenItem,
  actions,
}: Props) {
  const [picked, setPicked] = useState<BagKind>('special')
  const kind = shelves.some((shelf) => shelf.kind === picked) ? picked : shelves[0]?.kind
  const shown = finding ? shelves : shelves.filter((shelf) => shelf.kind === kind)
  const one = bags.find((bag) => bag.owner === owner)

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end gap-2">
        <button
          type="button"
          aria-pressed={!one}
          onClick={() => onPickOwner(undefined)}
          className={cn(
            'flex h-[5.5rem] w-20 cursor-pointer flex-col items-center justify-center rounded-xl text-sm font-semibold',
            one ? 'text-muted-foreground hover:bg-accent' : 'bg-accent ring-primary ring-2',
          )}
        >
          Everyone
        </button>
        {bags.map((bag) => (
          <button
            key={bag.owner}
            type="button"
            data-bag={bag.name}
            aria-pressed={bag.owner === owner}
            aria-label={`Only ${bag.name}’s bag`}
            onClick={() => onPickOwner(bag.owner === owner ? undefined : bag.owner)}
            className={cn(
              'flex h-[5.5rem] w-20 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl text-xs',
              bag.owner === owner ? 'bg-accent ring-primary ring-2' : 'hover:bg-accent',
            )}
          >
            <Face face={bag} className="size-12" />
            <span className="w-full truncate font-semibold">{bag.name}</span>
            <span className="text-muted-foreground tabular-nums">
              {bag.coins.find(({ coin }) => coin === 'gp')?.amount.toLocaleString('en') ?? '–'}
              {bag.ship ? '' : ' gp'}
            </span>
          </button>
        ))}
        <div className="ml-auto flex flex-wrap items-center gap-2 pb-1">
          {one?.coins.map(({ coin, amount }) => (
            <CoinField
              key={coin}
              coin={coin}
              amount={amount}
              who={one.name}
              onCommit={(typed) => actions.onCoins(one.owner, coin, typed)}
            />
          ))}
          <AddBox
            label={one ? `Add an item to ${one.name}` : 'Add an item'}
            search={search}
            onPick={(item) => (one ? actions.onAdd(one.owner, item) : onOpenItem(item))}
          />
        </div>
      </div>

      {finding ? null : (
        <fieldset aria-label="Kind" className="border-border flex gap-1 border-b-2">
          {BAG_KINDS.map((option) => {
            const shelf = shelves.find((candidate) => candidate.kind === option)
            return (
              <button
                key={option}
                type="button"
                disabled={!shelf}
                aria-pressed={option === kind}
                onClick={() => setPicked(option)}
                className={cn(
                  '-mb-0.5 cursor-pointer border-b-2 px-4 py-2 disabled:cursor-default disabled:opacity-30',
                  option === kind ? 'border-primary' : 'border-transparent opacity-60',
                )}
              >
                <KindMark kind={option} count={shelf?.items.length ?? 0} named />
              </button>
            )
          })}
        </fieldset>
      )}

      {shown.map((shelf) => (
        <section key={shelf.kind} aria-label={shelf.kind} className="grid gap-1">
          {finding ? <KindMark kind={shelf.kind} count={shelf.items.length} named /> : null}
          <div className="flex flex-wrap gap-1">
            {shelf.items.map((item) => (
              <ItemTile
                key={item.item}
                name={item.name}
                look={item.look}
                active={item.item === openItem}
                onOpen={() => onOpenItem(item.item)}
              >
                <span className="flex flex-wrap justify-center gap-1">
                  {item.holders.map((holder) => {
                    const face = bags.find((bag) => bag.owner === holder.owner)
                    return face ? (
                      <span key={holder.owner} className="flex items-center text-xs tabular-nums">
                        <Face face={face} className="size-5" />
                        {holder.count > 1 ? holder.count : null}
                      </span>
                    ) : null
                  })}
                </span>
              </ItemTile>
            ))}
          </div>
        </section>
      ))}
      {shown.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          {finding ? 'Nobody has anything like that.' : 'Nothing here.'}
        </p>
      ) : null}
    </div>
  )
}
