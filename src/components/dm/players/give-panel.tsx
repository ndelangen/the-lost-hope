import { Gift } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Select } from '#/components/ui/select'
import { COIN_NAMES, COINS, type Coin } from '#/lib/player-sheet'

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
 * Treasure for one PC: an item from the campaign's list, or coins. The find goes to this PC, who
 * shares it out from their own sheet.
 */
export function PcGivePanel<Entry extends Hit>({
  name,
  search,
  onGiveItem,
  onGiveCoins,
  said,
  held,
}: {
  name: string
  search: ((query: string) => readonly Entry[]) | undefined
  onGiveItem: (entry: Entry) => void
  onGiveCoins: (amount: string, coin: Coin) => void
  /** What the last gift did. */
  said?: string
  /** What the PC carries now. */
  held?: ReactNode
}) {
  const [amount, setAmount] = useState('')
  const [coin, setCoin] = useState<Coin>('gp')
  return (
    <div className="grid gap-3">
      <div className="grid gap-3 @2xl:grid-cols-2 @2xl:gap-6">
        <div className="grid content-start gap-2">
          <h4 className={heading}>Give {name} an item</h4>
          <ItemPicker
            label={`Item for ${name}`}
            search={search}
            hitText={(entry) => entry.name}
            onPick={onGiveItem}
          />
        </div>
        <form
          className="grid content-start gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            onGiveCoins(amount, coin)
            setAmount('')
          }}
        >
          <h4 className={heading}>Give {name} coins</h4>
          <div className="flex gap-2">
            <Input
              inputMode="numeric"
              aria-label={`Coins for ${name}`}
              placeholder="How many…"
              value={amount}
              onChange={(event) => setAmount(event.target.value.replace(/\D/g, ''))}
              className="w-28"
            />
            <Select
              aria-label="Which coins"
              value={coin}
              onChange={(event) => setCoin(event.target.value as Coin)}
              containerClassName="w-32"
              className="h-9"
            >
              {COINS.map((kind) => (
                <option key={kind} value={kind}>
                  {COIN_NAMES[kind]}
                </option>
              ))}
            </Select>
            <Button size="sm" variant="primary" type="submit" className="h-9" disabled={!amount}>
              Give
            </Button>
          </div>
        </form>
      </div>
      <output className="text-muted-foreground block min-h-5 text-sm">
        {said ?? `It lands on ${name}’s sheet; they share it out themselves.`}
      </output>
      {held}
    </div>
  )
}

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
