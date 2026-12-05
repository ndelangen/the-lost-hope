import { Backpack, Link, Minus, Plus, Search, X } from 'lucide-react'
import { useState } from 'react'

import {
  addItem,
  adjustCoin,
  adjustItem,
  ATTUNEMENT_LIMIT,
  attunedCount,
  changeCoins,
  COIN_NAMES,
  COINS,
  removeItem,
  toggleAttunement,
  type Coin,
} from '#/lib/play-prototype'
import {
  CATALOGUE_TYPE_LABELS,
  searchCatalogue,
  type CatalogueEntry,
} from '#/lib/play-prototype-catalogue'
import { cn } from '#/lib/utils'

import { PlayButton, Stepper, Tag } from './controls'
import { Hint, Inline, RowList, SheetSection } from './layout'
import { COLUMN, type TabProps } from './tab-props'
import { Term, TermNote } from './terms'
import { TONE_TEXT } from './tones'

const COIN_FACE: Record<Coin, string> = {
  cp: 'bg-[#c2703d]',
  sp: 'bg-slate-300',
  gp: 'bg-yellow-400',
  pp: 'bg-slate-200 shadow-[inset_0_0_0_2px_#7dd3fc]',
}

const FIELD =
  'border-input bg-background focus:outline-primary h-[50px] w-full rounded-xl border-2 px-3 text-[17px] font-semibold focus:outline-2 focus:outline-offset-1'

/**
 * The Bag tab: coins you count up and down, and your items. Items can only come from the
 * campaign's own list, found by searching it; magic ones can be attuned, three at most.
 */
export function BagTab({
  state,
  open,
  onOpen,
  act,
  quiet,
  catalogue,
}: TabProps & {
  /** Every item a bag can hold; undefined while the list loads. */
  catalogue: readonly CatalogueEntry[] | undefined
}) {
  const [query, setQuery] = useState('')
  const [coinAmount, setCoinAmount] = useState('')
  const byId = new Map(catalogue?.map((entry) => [entry.id, entry]))
  const attuned = attunedCount(state)
  const adding = open === 'bag:add'

  return (
    <>
      <div className={COLUMN}>
        <SheetSection title="Coins">
          <RowList>
            {COINS.map((coin) => {
              const name = COIN_NAMES[coin]
              const id = `coin:${coin}:amount`
              const amount = Math.floor(Number(coinAmount))
              const change = (sign: 1 | -1) => {
                if (!(amount > 0)) return
                const enough = sign > 0 || amount <= state.coins[coin]
                act((current) => changeCoins(current, coin, sign * amount), { keepOpen: !enough })
                if (enough) setCoinAmount('')
              }
              return (
                <li key={coin}>
                  <div className="flex min-h-[60px] items-center gap-1.5 py-1 pr-2 pl-3">
                    <button
                      type="button"
                      aria-expanded={open === id}
                      aria-label={`${name}: a bigger amount`}
                      onClick={() => {
                        setCoinAmount('')
                        onOpen(id)
                      }}
                      className="flex min-h-[52px] min-w-0 flex-1 cursor-pointer items-center gap-2.5 py-2 pr-1 text-left"
                    >
                      <span className="grid w-7 shrink-0 place-items-center">
                        <span
                          className={cn(
                            'block size-[22px] rounded-full border-2 border-black/35 shadow-[inset_0_0_0_2px_rgb(255_255_255/0.25)]',
                            COIN_FACE[coin],
                          )}
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <b className="block leading-tight">{name}</b>
                        <small className="text-muted-foreground block text-[13px]">
                          Tap for a bigger amount
                        </small>
                      </span>
                    </button>
                    <Stepper
                      value={state.coins[coin]}
                      label={name}
                      onChange={(by) => quiet((current) => adjustCoin(current, coin, by))}
                    />
                  </div>
                  {open === id ? (
                    <Inline>
                      <input
                        className={cn(FIELD, 'tabular-nums')}
                        inputMode="numeric"
                        pattern="[0-9]*"
                        placeholder={`How many ${name.toLowerCase()}?`}
                        aria-label={`Amount of ${name}`}
                        value={coinAmount}
                        onChange={(event) => setCoinAmount(event.target.value.replace(/\D/g, ''))}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <PlayButton tone="heal" onClick={() => change(1)}>
                          <Plus aria-hidden /> You got it
                        </PlayButton>
                        <PlayButton onClick={() => change(-1)}>
                          <Minus aria-hidden /> You spent it
                        </PlayButton>
                      </div>
                    </Inline>
                  ) : null}
                </li>
              )
            })}
          </RowList>
        </SheetSection>
      </div>

      <div className={COLUMN}>
        <SheetSection
          title={
            <>
              <Backpack aria-hidden /> Your bag
            </>
          }
          count={
            <span className={cn('inline-flex items-center gap-1', TONE_TEXT.attune)}>
              <Link aria-hidden className="size-3.5" />
              <Term at="attune" term="attune">
                Attuned
              </Term>{' '}
              <span className="tabular-nums">
                {attuned} of {ATTUNEMENT_LIMIT}
              </span>
            </span>
          }
        >
          <TermNote at="attune" />
          <PlayButton block aria-expanded={adding} onClick={() => onOpen('bag:add')}>
            <Plus aria-hidden /> Add an item
          </PlayButton>
          {adding ? (
            <Inline boxed>
              <div className="flex items-center gap-2">
                <Search aria-hidden className="text-muted-foreground size-5 shrink-0" />
                <input
                  // oxlint-disable-next-line jsx-a11y/no-autofocus -- the search opened because the player asked for it
                  autoFocus
                  className={FIELD}
                  type="search"
                  placeholder="Search the item list"
                  aria-label="Search the item list"
                  autoComplete="off"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              {catalogue ? (
                <SearchResults
                  hits={searchCatalogue(catalogue, query)}
                  total={catalogue.length}
                  searching={Boolean(query.trim())}
                  countOf={(id) => state.bag.find((entry) => entry.item === id)?.count}
                  onAdd={(entry) =>
                    act((current) => addItem(current, entry.id, entry.name), { keepOpen: true })
                  }
                />
              ) : (
                <p className="text-muted-foreground">Loading the item list…</p>
              )}
              <Hint>
                Items come from the campaign’s list. Missing something? Ask your DM to add it.
              </Hint>
            </Inline>
          ) : null}
          <RowList>
            {state.bag.length === 0 ? (
              <li className="bg-muted/60 p-3 text-[15px]">Your bag is empty.</li>
            ) : null}
            {state.bag.map((held) => {
              const entry = byId.get(held.item)
              const name = entry?.name ?? (catalogue ? 'Unknown item' : '…')
              const id = `bag:${held.item}:info`
              const full = !held.attuned && attuned >= ATTUNEMENT_LIMIT
              return (
                <li key={held.item}>
                  <div className="flex min-h-[60px] items-center gap-1.5 py-1 pr-2">
                    <button
                      type="button"
                      aria-expanded={open === id}
                      onClick={() => onOpen(id)}
                      className="min-h-[52px] min-w-0 flex-1 cursor-pointer py-2 pr-1 pl-3 text-left"
                    >
                      <b className="block leading-tight">{name}</b>
                      <small className="text-muted-foreground mt-px block text-[13px]">
                        {entry ? CATALOGUE_TYPE_LABELS[entry.type] : ''}
                        {entry?.attunement ? (
                          held.attuned ? (
                            <>
                              {' · '}
                              <span className={TONE_TEXT.attune}>attuned</span>
                            </>
                          ) : (
                            ' · needs attunement'
                          )
                        ) : null}
                      </small>
                    </button>
                    <Stepper
                      value={held.count}
                      label={name}
                      onChange={(by) => {
                        if (held.count + by <= 0)
                          act((current) => removeItem(current, held.item, name))
                        else quiet((current) => adjustItem(current, held.item, by))
                      }}
                    />
                  </div>
                  {open === id ? (
                    <Inline>
                      {entry?.about ? <p>{entry.about}</p> : null}
                      {entry?.attunement ? (
                        <>
                          <PlayButton
                            block
                            tone={held.attuned ? 'attune' : undefined}
                            aria-pressed={Boolean(held.attuned)}
                            disabled={full}
                            onClick={() =>
                              act((current) => toggleAttunement(current, held.item, name), {
                                keepOpen: true,
                              })
                            }
                          >
                            <Link aria-hidden />{' '}
                            {held.attuned ? 'Attuned. Tap to end it' : 'Attune to this'}
                          </PlayButton>
                          {full ? (
                            <Hint>
                              You’re attuned to {ATTUNEMENT_LIMIT} items already. End one first.
                            </Hint>
                          ) : null}
                        </>
                      ) : null}
                      <div>
                        <PlayButton
                          size="sm"
                          variant="plain"
                          onClick={() => act((current) => removeItem(current, held.item, name))}
                        >
                          <X aria-hidden /> Remove from your bag
                        </PlayButton>
                      </div>
                    </Inline>
                  ) : null}
                </li>
              )
            })}
          </RowList>
        </SheetSection>
      </div>
    </>
  )
}

/** What the item search found: tap one to put it in the bag. */
function SearchResults({
  hits,
  total,
  searching,
  countOf,
  onAdd,
}: {
  hits: readonly CatalogueEntry[]
  total: number
  searching: boolean
  /** How many of an item the bag already holds. */
  countOf: (id: string) => number | undefined
  onAdd: (entry: CatalogueEntry) => void
}) {
  if (!hits.length) return <p className="text-muted-foreground">Nothing on the list matches.</p>
  return (
    <>
      <RowList>
        {hits.map((entry) => {
          const have = countOf(entry.id)
          return (
            <li key={entry.id}>
              <button
                type="button"
                onClick={() => onAdd(entry)}
                className="flex min-h-[54px] w-full cursor-pointer items-center gap-3 px-3 py-1.5 text-left"
              >
                <span className="min-w-0 flex-1">
                  <b className="block leading-tight">{entry.name}</b>
                  <small className="text-muted-foreground line-clamp-2 text-[13px]">
                    {[
                      CATALOGUE_TYPE_LABELS[entry.type],
                      entry.attunement ? 'needs attunement' : '',
                      entry.about,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </small>
                </span>
                <Tag>{have ? `you have ${have}` : 'add'}</Tag>
                <Plus aria-hidden className="size-5 shrink-0" />
              </button>
            </li>
          )
        })}
      </RowList>
      {searching ? null : <Hint>Type to search all {total.toLocaleString('en')} items.</Hint>}
    </>
  )
}
