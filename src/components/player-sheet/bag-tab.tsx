import { ArrowRightLeft, Backpack, Link, Minus, Pencil, Plus, Search, X } from 'lucide-react'
import { useState } from 'react'

import {
  addContainer,
  addItem,
  adjustCoin,
  adjustItem,
  ATTUNEMENT_LIMIT,
  attunedCount,
  changeCoins,
  COIN_NAMES,
  COINS,
  moveItem,
  ON_YOU,
  removeContainer,
  removeItem,
  renameContainer,
  toggleAttunement,
  type Coin,
  type PlayContainer,
} from '#/lib/player-sheet'
import {
  CATALOGUE_TYPE_LABELS,
  searchCatalogue,
  type CatalogueEntry,
} from '#/lib/player-sheet-catalogue'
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

/** Containers a player often adds, offered as one tap. */
const SUGGESTED_CONTAINERS = ['Backpack', 'Belt pouch', 'Bag of Holding', 'Saddlebags']

/** A new container's id: unique on this sheet, made on this device. */
const newContainerId = () => `c-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/**
 * The Bag tab: coins you count up and down, and your containers with the items in each. Items can
 * only come from the campaign's own list, found by searching it; magic ones can be attuned, three
 * at most.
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
  const [coinAmount, setCoinAmount] = useState('')
  const [containerName, setContainerName] = useState('')
  const attuned = attunedCount(state)
  const addingContainer = open === 'bag:new-container'
  const add = (name: string) => {
    if (!name.trim()) return
    act((current) => addContainer(current, newContainerId(), name))
    setContainerName('')
  }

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
        <p className="flex items-center gap-1.5 text-[15px]">
          <span className={cn('inline-flex items-center gap-1', TONE_TEXT.attune)}>
            <Link aria-hidden className="size-4" />
            <Term at="attune" term="attune">
              Attuned
            </Term>
          </span>
          <span className="tabular-nums">
            {attuned} of {ATTUNEMENT_LIMIT}
          </span>
        </p>
        <TermNote at="attune" />
        {state.containers.map((container) => (
          <ContainerSection
            key={container.id}
            container={container}
            tab={{ state, open, onOpen, act, quiet }}
            catalogue={catalogue}
          />
        ))}
        <PlayButton
          block
          variant="plain"
          aria-expanded={addingContainer}
          onClick={() => onOpen('bag:new-container')}
        >
          <Plus aria-hidden /> Add a container
        </PlayButton>
        {addingContainer ? (
          <Inline boxed>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_CONTAINERS.filter(
                (name) => !state.containers.some((container) => container.name === name),
              ).map((name) => (
                <PlayButton key={name} size="sm" onClick={() => add(name)}>
                  <Backpack aria-hidden /> {name}
                </PlayButton>
              ))}
            </div>
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                add(containerName)
              }}
            >
              <input
                className={FIELD}
                placeholder="Or name your own"
                aria-label="Container name"
                autoComplete="off"
                value={containerName}
                onChange={(event) => setContainerName(event.target.value)}
              />
              <PlayButton type="submit" disabled={!containerName.trim()}>
                Add
              </PlayButton>
            </form>
          </Inline>
        ) : null}
      </div>
    </>
  )
}

/** One container: what is in it, adding to it, moving things out, renaming and removing it. */
function ContainerSection({
  container,
  tab: { state, open, onOpen, act, quiet },
  catalogue,
}: {
  container: PlayContainer
  tab: Pick<TabProps, 'state' | 'open' | 'onOpen' | 'act' | 'quiet'>
  catalogue: readonly CatalogueEntry[] | undefined
}) {
  const [query, setQuery] = useState('')
  const [name, setName] = useState(container.name)
  const byId = new Map(catalogue?.map((entry) => [entry.id, entry]))
  const attuned = attunedCount(state)
  const held = state.bag.filter((entry) => entry.in === container.id)
  const others = state.containers.filter((other) => other.id !== container.id)
  const at = `bag:${container.id}`
  const adding = open === `${at}:add`
  const editing = open === `${at}:edit`
  const items = held.reduce((sum, entry) => sum + entry.count, 0)

  return (
    <SheetSection
      title={
        <>
          <Backpack aria-hidden /> {container.name}
        </>
      }
      count={
        <span className="inline-flex items-center gap-2">
          <span className="tabular-nums">{items === 1 ? '1 item' : `${items} items`}</span>
          <button
            type="button"
            aria-expanded={editing}
            aria-label={`Change ${container.name}`}
            onClick={() => {
              setName(container.name)
              onOpen(`${at}:edit`)
            }}
            className="text-muted-foreground hover:text-foreground grid size-8 cursor-pointer place-items-center rounded-lg"
          >
            <Pencil aria-hidden className="size-4" />
          </button>
        </span>
      }
    >
      {editing ? (
        <Inline boxed>
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              act((current) => renameContainer(current, container.id, name))
            }}
          >
            <input
              className={FIELD}
              aria-label="Container name"
              autoComplete="off"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <PlayButton type="submit" disabled={!name.trim() || name.trim() === container.name}>
              Rename
            </PlayButton>
          </form>
          {container.id === ON_YOU.id ? (
            <Hint>What you wear and hold. It stays, whatever you call it.</Hint>
          ) : (
            <div>
              <PlayButton
                size="sm"
                variant="plain"
                onClick={() => act((current) => removeContainer(current, container.id))}
              >
                <X aria-hidden /> Remove {container.name}
              </PlayButton>
              {held.length ? <Hint>Move or remove what is in it first.</Hint> : null}
            </div>
          )}
        </Inline>
      ) : null}
      <RowList>
        {held.map((entryHeld) => {
          const entry = byId.get(entryHeld.item)
          const itemName = entry?.name ?? (catalogue ? 'Unknown item' : '…')
          const id = `${at}:${entryHeld.item}:info`
          const full = !entryHeld.attuned && attuned >= ATTUNEMENT_LIMIT
          return (
            <li key={entryHeld.item}>
              <div className="flex min-h-[60px] items-center gap-1.5 py-1 pr-2">
                <button
                  type="button"
                  aria-expanded={open === id}
                  onClick={() => onOpen(id)}
                  className="min-h-[52px] min-w-0 flex-1 cursor-pointer py-2 pr-1 pl-3 text-left"
                >
                  <b className="block leading-tight">{itemName}</b>
                  <small className="text-muted-foreground mt-px block text-[13px]">
                    {entry ? CATALOGUE_TYPE_LABELS[entry.type] : ''}
                    {entry?.attunement ? (
                      entryHeld.attuned ? (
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
                {entry?.unique ? null : (
                  <Stepper
                    value={entryHeld.count}
                    label={itemName}
                    onChange={(by) => {
                      if (entryHeld.count + by <= 0)
                        act((current) =>
                          removeItem(current, entryHeld.item, container.id, itemName),
                        )
                      else quiet((current) => adjustItem(current, entryHeld.item, container.id, by))
                    }}
                  />
                )}
              </div>
              {open === id ? (
                <Inline>
                  {entry?.about ? <p>{entry.about}</p> : null}
                  {entry?.attunement ? (
                    <>
                      <PlayButton
                        block
                        tone={entryHeld.attuned ? 'attune' : undefined}
                        aria-pressed={Boolean(entryHeld.attuned)}
                        disabled={full}
                        onClick={() =>
                          act(
                            (current) =>
                              toggleAttunement(current, entryHeld.item, container.id, itemName),
                            { keepOpen: true },
                          )
                        }
                      >
                        <Link aria-hidden />{' '}
                        {entryHeld.attuned ? 'Attuned. Tap to end it' : 'Attune to this'}
                      </PlayButton>
                      {full ? (
                        <Hint>
                          You’re attuned to {ATTUNEMENT_LIMIT} items already. End one first.
                        </Hint>
                      ) : null}
                    </>
                  ) : null}
                  {others.length ? (
                    <div className="grid gap-2">
                      <small className="text-muted-foreground text-[13px] font-semibold">
                        Move{' '}
                        {entryHeld.count > 1 && !entry?.unique ? `all ${entryHeld.count}` : 'it'} to
                      </small>
                      <div className="flex flex-wrap gap-2">
                        {others.map((other) => (
                          <PlayButton
                            key={other.id}
                            size="sm"
                            onClick={() =>
                              act((current) =>
                                moveItem(current, entryHeld.item, container.id, other.id, itemName),
                              )
                            }
                          >
                            <ArrowRightLeft aria-hidden /> {other.name}
                          </PlayButton>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  <div>
                    <PlayButton
                      size="sm"
                      variant="plain"
                      onClick={() =>
                        act((current) =>
                          removeItem(current, entryHeld.item, container.id, itemName),
                        )
                      }
                    >
                      <X aria-hidden /> Remove from {container.name}
                    </PlayButton>
                  </div>
                </Inline>
              ) : null}
            </li>
          )
        })}
        <li>
          <button
            type="button"
            aria-expanded={adding}
            onClick={() => onOpen(`${at}:add`)}
            className="text-muted-foreground hover:text-foreground flex min-h-[52px] w-full cursor-pointer items-center gap-2 px-3 text-left font-semibold"
          >
            <Plus aria-hidden className="size-5" /> Add an item
          </button>
        </li>
      </RowList>
      {adding ? (
        <Inline boxed>
          <div className="flex items-center gap-2">
            <Search aria-hidden className="text-muted-foreground size-5 shrink-0" />
            <input
              // oxlint-disable-next-line jsx-a11y/no-autofocus -- the search opened because the player asked for it
              autoFocus
              className={FIELD}
              type="search"
              placeholder={`Search for ${container.name}`}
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
              tagOf={(entry) => {
                if (entry.unique) {
                  const elsewhere = state.bag.find((candidate) => candidate.item === entry.id)
                  if (!elsewhere) return 'add'
                  return elsewhere.in === container.id
                    ? 'you have it'
                    : `in ${state.containers.find(({ id }) => id === elsewhere.in)?.name}`
                }
                const have = held.find((candidate) => candidate.item === entry.id)?.count
                return have ? `you have ${have}` : 'add'
              }}
              onAdd={(entry) =>
                act(
                  (current) => addItem(current, entry.id, entry.name, container.id, entry.unique),
                  { keepOpen: true },
                )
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
    </SheetSection>
  )
}

/** What the item search found: tap one to put it in the container. */
function SearchResults({
  hits,
  total,
  searching,
  tagOf,
  onAdd,
}: {
  hits: readonly CatalogueEntry[]
  total: number
  searching: boolean
  /** What a result says it is to this container: `add`, `you have 2`, `in Backpack`. */
  tagOf: (entry: CatalogueEntry) => string
  onAdd: (entry: CatalogueEntry) => void
}) {
  if (!hits.length) return <p className="text-muted-foreground">Nothing on the list matches.</p>
  return (
    <>
      <RowList>
        {hits.map((entry) => {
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
                <Tag>{tagOf(entry)}</Tag>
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
