import { Gift } from 'lucide-react'
import { useState } from 'react'

import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'

type Hit = { id: string; name: string }

/** Finds an item on the campaign's list by name; picking a hit hands it over. */
function ItemPicker<Entry extends Hit>({
  label,
  waitingFor,
  search,
  hitText,
  onPick,
}: {
  label: string
  /** Why the list can't be searched yet, when something else has to happen first. */
  waitingFor?: string
  /** Items matching what the DM typed; undefined while the item list loads. */
  search: ((query: string) => readonly Entry[]) | undefined
  /** What a hit's button says. */
  hitText: (entry: Entry) => string
  onPick: (entry: Entry) => void
}) {
  const [query, setQuery] = useState('')
  const hits = query.trim() && search ? search(query) : []
  return (
    <>
      <Input
        type="search"
        aria-label={label}
        placeholder={waitingFor ?? (search ? 'Search the item list…' : 'Loading the item list…')}
        disabled={Boolean(waitingFor) || !search}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {hits.length ? (
        <ul className="flex flex-wrap gap-1.5">
          {hits.map((entry) => (
            <li key={entry.id}>
              <Button
                size="sm"
                onClick={() => {
                  onPick(entry)
                  setQuery('')
                }}
              >
                <Gift aria-hidden className="size-4" /> {hitText(entry)}
              </Button>
            </li>
          ))}
        </ul>
      ) : query.trim() && search ? (
        <p className="text-muted-foreground text-sm">Nothing on the list matches.</p>
      ) : null}
    </>
  )
}

const heading = 'text-sm font-semibold'

/**
 * A PC buys an item with DM tokens: the DM sets the price agreed at the table, then picks the
 * item, which takes the tokens and hands it over at once.
 */
export function PcBuyPanel<Entry extends Hit>({
  name,
  tokens,
  search,
  onBuy,
  said,
}: {
  name: string
  /** The DM tokens the PC has to spend. */
  tokens: number
  search: ((query: string) => readonly Entry[]) | undefined
  onBuy: (entry: Entry, price: string) => void
  /** What the last purchase did. */
  said?: string
}) {
  const [price, setPrice] = useState('')
  const cost = Number(price)
  const affordable = cost >= 1 && cost <= tokens
  return (
    <div className="grid gap-3">
      <div className="grid gap-3 @2xl:grid-cols-[14rem_minmax(0,1fr)] @2xl:gap-6">
        <div className="grid content-start gap-2">
          <h4 className={heading}>1. Price in DM tokens</h4>
          <Input
            inputMode="numeric"
            aria-label={`Price in DM tokens for ${name}`}
            placeholder={`Of ${name}’s ${tokens}…`}
            value={price}
            onChange={(event) => setPrice(event.target.value.replace(/\D/g, ''))}
            className="w-36"
          />
          {price && !affordable ? (
            <p className="text-sm text-red-700 dark:text-red-400">
              {cost < 1 ? 'The price is at least 1.' : `${name} has only ${tokens}.`}
            </p>
          ) : null}
        </div>
        <div className="grid content-start gap-2">
          <h4 className={heading}>2. The item {name} buys</h4>
          <ItemPicker
            label={`Item ${name} buys`}
            waitingFor={affordable ? undefined : 'Set a price first…'}
            search={search}
            hitText={(entry) => `${entry.name} for ${cost}`}
            onPick={(entry) => {
              onBuy(entry, price)
              setPrice('')
            }}
          />
        </div>
      </div>
      <output className="text-muted-foreground block min-h-5 text-sm">
        {said ?? 'Picking the item takes the tokens and puts it on their sheet in one go.'}
      </output>
    </div>
  )
}
