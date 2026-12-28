import {
  ArrowRightLeft,
  Backpack,
  HandHelping,
  Link,
  Minus,
  Plus,
  Search,
  Ship,
  X,
} from 'lucide-react'
import { memo, useRef, useState, type ReactNode } from 'react'

import {
  addItem,
  adjustCoin,
  adjustItem,
  ATTUNEMENT_LIMIT,
  attunedCount,
  changeCoins,
  COIN_NAMES,
  COINS,
  inside,
  moveItem,
  moveTargets,
  ON_YOU,
  removeItem,
  toggleAttunement,
  type Coin,
} from '#/lib/player-sheet'
import {
  CATALOGUE_TYPE_LABELS,
  catalogueById,
  searchCatalogue,
  type CatalogueEntry,
} from '#/lib/player-sheet-catalogue'
import { arrivals } from '#/lib/player-sheet-motion'
import { cn } from '#/lib/utils'

import { PlayButton, Stepper, Tag } from './controls'
import { Hint, Inline, PANEL_PART, RowList, SheetSection } from './layout'
import { flip, land } from './moments'
import { useChange, wash } from './motion'
import { COLUMN, type Friend, type GiveCoinsTo, type GiveTo, type TabProps } from './tab-props'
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

/** A new container's id: unique on this sheet, made on this device. */
const newContainerId = () => `c-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/**
 * The Bag tab: coins you count up and down, and your containers with the items in each. Items can
 * only come from the campaign's own list, found by searching it; magic ones can be attuned, three
 * at most.
 */
export const BagTab = memo(function BagTab({
  state,
  open,
  onOpen,
  act,
  quiet,
  catalogue,
  friends,
  onGive,
  onGiveCoins,
  ships,
  holds,
}: TabProps & {
  /** Every item a bag can hold; undefined while the list loads. */
  catalogue: readonly CatalogueEntry[] | undefined
  /** The other characters at the table, who can be handed things. */
  friends: readonly Friend[]
  onGive: GiveTo
  onGiveCoins: GiveCoinsTo
  /** The party's ships: things can go into their holds as well. */
  ships: readonly Friend[]
  /** What is in each ship's hold, under the character's own things. */
  holds: ReactNode
}) {
  const [coinAmount, setCoinAmount] = useState('')
  const attuned = attunedCount(state)
  const byId = catalogueById(catalogue)
  const containers = placesOf(state, byId, 'On you')

  return (
    <>
      <div className={COLUMN}>
        {ships.length ? (
          <div className="flex flex-wrap gap-2">
            {ships.map((ship) => (
              <PlayButton
                key={ship.key}
                size="sm"
                onClick={() =>
                  document
                    .getElementById(`${ship.key}-${ON_YOU}`)
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
              >
                <Ship aria-hidden /> See {ship.name}’s hold
              </PlayButton>
            ))}
          </div>
        ) : null}
        <SheetSection lead title="Coins">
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
                <li key={coin} data-row>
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
                        <CoinFace coin={coin} count={state.coins[coin]} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <b className="sheet-story block leading-tight">{name}</b>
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
                      {friends.length ? (
                        <div className="grid gap-2">
                          <small className="text-muted-foreground text-[13px] font-semibold">
                            Give it to
                          </small>
                          <div className="flex flex-wrap gap-2">
                            {friends.map((friend) => (
                              <PlayButton
                                key={friend.key}
                                size="sm"
                                disabled={!(amount > 0)}
                                onClick={() => {
                                  onGiveCoins(friend, coin, amount)
                                  if (amount <= state.coins[coin]) setCoinAmount('')
                                }}
                              >
                                <HandHelping aria-hidden /> {friend.name}
                              </PlayButton>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </Inline>
                  ) : null}
                </li>
              )
            })}
          </RowList>
        </SheetSection>
      </div>

      <div className={COLUMN}>
        <p className={cn(PANEL_PART, 'flex items-center gap-1.5 text-[15px]')}>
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
        {containers.map((container) => (
          <ContainerSection
            key={container.id}
            container={container}
            containers={containers}
            tab={{ state, open, onOpen, act, quiet }}
            catalogue={catalogue}
            byId={byId}
            friends={[...friends, ...ships]}
            onGive={onGive}
            words={YOUR_BAG}
          />
        ))}
      </div>
      {holds}
    </>
  )
})

/** One kind of coin as a coin. When you get more of it, it flips. */
function CoinFace({ coin, count }: { coin: Coin; count: number }) {
  const face = useRef<HTMLSpanElement>(null)
  useChange(count, (before, now) => {
    if (now > before) flip(face.current)
  })
  return (
    <span
      ref={face}
      className={cn(
        'block size-[22px] rounded-full border-2 border-black/35 shadow-[inset_0_0_0_2px_rgb(255_255_255/0.25)]',
        COIN_FACE[coin],
      )}
    />
  )
}

/** A place things are kept: the character, or a container they have. */
type Place = { id: string; name: string; path: string[] }

/** What is loose (on the character, or in a hold), then every container, each right after the one holding it. */
function placesOf(
  state: TabProps['state'],
  byId: ReadonlyMap<string, CatalogueEntry>,
  top: string,
): Place[] {
  const places: Place[] = []
  const visit = (id: string, name: string, path: string[]) => {
    places.push({ id, name, path })
    for (const entry of inside(state, id))
      // Something inside makes it a container even before the item list says so.
      if (byId.get(entry.item)?.container || inside(state, entry.id).length)
        visit(entry.id, byId.get(entry.item)?.name ?? '…', [...path, name])
  }
  visit(ON_YOU, top, [])
  return places
}

/** What a bag calls itself: the character's own, or a ship's hold. */
type BagWords = {
  /** Names its open panels and its sections on the page. */
  at: string
  icon: ReactNode
  bag: string
  loose: string
  onto: string
  add: string
  has: string
  hasIt: string
}

const YOUR_BAG: BagWords = {
  at: 'bag',
  icon: <Backpack aria-hidden />,
  bag: 'your bag',
  loose: 'on you',
  onto: 'onto you',
  add: 'Add an item',
  has: 'you have',
  hasIt: 'you have it',
}

/**
 * What is in a ship's hold, which the whole party shares: count things up and down, move them
 * between its containers, and hand them to yourself or someone else.
 */
export function HoldSections({
  ship,
  tab,
  catalogue,
  takers,
  onTake,
}: {
  ship: Friend
  tab: Pick<TabProps, 'state' | 'open' | 'onOpen' | 'act' | 'quiet'>
  catalogue: readonly CatalogueEntry[] | undefined
  /** Who can take things out: this character first. */
  takers: readonly Friend[]
  onTake: GiveTo
}) {
  // Nobody is attuned to a thing that lies in a hold.
  const listed = catalogue?.map((entry) => ({ ...entry, attunement: false }))
  const byId = new Map(listed?.map((entry) => [entry.id, entry]))
  const containers = placesOf(tab.state, byId, `${ship.name}’s hold`)
  const words: BagWords = {
    at: ship.key,
    icon: <Ship aria-hidden />,
    bag: 'the hold',
    loose: 'loose in the hold',
    onto: 'out, loose in the hold',
    add: 'Put something in the hold',
    has: 'aboard:',
    hasIt: 'already here',
  }
  return (
    <div className={COLUMN}>
      {containers.map((container) => (
        <ContainerSection
          key={container.id}
          container={container}
          containers={containers}
          tab={tab}
          catalogue={listed}
          byId={byId}
          friends={takers}
          onGive={onTake}
          words={words}
        />
      ))}
    </div>
  )
}

/** One container: what is in it, adding to it, and moving things out of it. */
function ContainerSection({
  container,
  containers,
  tab: { state, open, onOpen, act, quiet },
  catalogue,
  byId,
  friends,
  onGive,
  words,
}: {
  container: Place
  containers: readonly Place[]
  tab: Pick<TabProps, 'state' | 'open' | 'onOpen' | 'act' | 'quiet'>
  catalogue: readonly CatalogueEntry[] | undefined
  byId: ReadonlyMap<string, CatalogueEntry>
  friends: readonly Friend[]
  onGive: GiveTo
  words: BagWords
}) {
  const [query, setQuery] = useState('')
  /** Whether a stack goes to someone one at a time or all at once. */
  const [givingAll, setGivingAll] = useState(false)
  const attuned = attunedCount(state)
  const held = inside(state, container.id)
  const at = `${words.at}:${container.id}`
  const adding = open === `${at}:add`
  const items = held.reduce((sum, entry) => sum + entry.count, 0)
  const placeName = (id: string) => containers.find((place) => place.id === id)?.name ?? words.bag
  const where = (id: string) => (id === ON_YOU ? words.loose : `in ${placeName(id)}`)
  const list = useRef<HTMLUListElement>(null)
  // What is put in, moved in or handed to you arrives on the list.
  const ids = held.map((entry) => entry.id)
  useChange(ids.join(' '), (before) => {
    for (const index of arrivals(before.split(' '), ids)) {
      const row = list.current?.children[index]
      land(row)
      wash(row, 'ink', 0.22)
    }
  })

  return (
    <SheetSection
      id={`${words.at}-${container.id}`}
      lead={words === YOUR_BAG && container.id === ON_YOU}
      title={
        <>
          {container.id === ON_YOU ? words.icon : <Backpack aria-hidden />} {container.name}
          {container.path.length > 1 ? (
            <span className="font-semibold tracking-normal normal-case">
              in {container.path.at(-1)}
            </span>
          ) : null}
        </>
      }
      count={<span className="tabular-nums">{items === 1 ? '1 item' : `${items} items`}</span>}
    >
      <RowList ref={list}>
        {held.map((entryHeld) => {
          const entry = byId.get(entryHeld.item)
          const itemName = entry?.name ?? (catalogue ? 'Unknown item' : '…')
          const id = `${at}:${entryHeld.id}:info`
          const full = !entryHeld.attuned && attuned >= ATTUNEMENT_LIMIT
          const holds = entry?.container ? inside(state, entryHeld.id) : []
          const stack = entryHeld.count > 1 && !entry?.unique && !entry?.container
          const targets = moveTargets(
            state,
            entryHeld.id,
            containers.map((place) => place.id).filter((place) => place !== ON_YOU),
          )
          return (
            <li key={entryHeld.id} data-row className="relative">
              <div className="flex min-h-[60px] items-center gap-1.5 py-1 pr-2">
                <button
                  type="button"
                  aria-expanded={open === id}
                  onClick={() => onOpen(id)}
                  className="min-h-[52px] min-w-0 flex-1 cursor-pointer py-2 pr-1 pl-3 text-left"
                >
                  <b className="sheet-story flex items-center gap-1.5 leading-tight">
                    {entry?.container ? (
                      <Backpack aria-hidden className="text-muted-foreground size-4 shrink-0" />
                    ) : null}
                    {itemName}
                  </b>
                  <small className="text-muted-foreground mt-px block text-[13px]">
                    {entry ? CATALOGUE_TYPE_LABELS[entry.type] : ''}
                    {entry?.container
                      ? ` · holds ${holds.length === 1 ? '1 thing' : `${holds.length} things`}`
                      : ''}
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
                {entry?.unique || entry?.container ? null : (
                  <Stepper
                    value={entryHeld.count}
                    label={itemName}
                    onChange={(by) => {
                      if (entryHeld.count + by <= 0)
                        act((current) => removeItem(current, entryHeld.id, itemName, words.bag))
                      else quiet((current) => adjustItem(current, entryHeld.id, by))
                    }}
                  />
                )}
              </div>
              {open === id ? (
                <Inline>
                  {entry?.about ? <p>{entry.about}</p> : null}
                  {entry?.container ? (
                    <PlayButton
                      size="sm"
                      onClick={() =>
                        document
                          .getElementById(`${words.at}-${entryHeld.id}`)
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }
                    >
                      <Backpack aria-hidden /> See what’s inside
                    </PlayButton>
                  ) : null}
                  {entry?.attunement ? (
                    <>
                      <PlayButton
                        block
                        tone={entryHeld.attuned ? 'attune' : undefined}
                        aria-pressed={Boolean(entryHeld.attuned)}
                        disabled={full}
                        onClick={() =>
                          act((current) => toggleAttunement(current, entryHeld.id, itemName), {
                            keepOpen: true,
                          })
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
                  {targets.length ? (
                    <div className="grid gap-2">
                      <small className="text-muted-foreground text-[13px] font-semibold">
                        Move{' '}
                        {entry?.container
                          ? 'it, and what’s inside,'
                          : entryHeld.count > 1 && !entry?.unique
                            ? `all ${entryHeld.count}`
                            : 'it'}{' '}
                        to
                      </small>
                      <div className="flex flex-wrap gap-2">
                        {targets.map((target) => (
                          <PlayButton
                            key={target}
                            size="sm"
                            onClick={() =>
                              act((current) =>
                                moveItem(
                                  current,
                                  entryHeld.id,
                                  { id: target, name: placeName(target) },
                                  itemName,
                                  Boolean(entry?.container),
                                  words.onto,
                                ),
                              )
                            }
                          >
                            <ArrowRightLeft aria-hidden /> {placeName(target)}
                          </PlayButton>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  {friends.length ? (
                    <GiveSection
                      friends={friends}
                      what={
                        entry?.container
                          ? 'it, and what’s inside,'
                          : stack && givingAll
                            ? `all ${entryHeld.count}`
                            : stack
                              ? 'one'
                              : 'it'
                      }
                      choice={
                        stack
                          ? { all: givingAll, count: entryHeld.count, onAll: setGivingAll }
                          : undefined
                      }
                      onGive={(friend) =>
                        onGive(
                          friend,
                          entryHeld,
                          itemName,
                          stack && givingAll ? entryHeld.count : stack ? 1 : entryHeld.count,
                          Boolean(entry?.unique),
                        )
                      }
                    />
                  ) : null}
                  <div>
                    <PlayButton
                      size="sm"
                      variant="plain"
                      onClick={() =>
                        act((current) => removeItem(current, entryHeld.id, itemName, words.bag))
                      }
                    >
                      <X aria-hidden /> Take it out of {words.bag}
                    </PlayButton>
                    {holds.length ? <Hint>Empty it first: move what’s inside.</Hint> : null}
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
            <Plus aria-hidden className="size-5" />{' '}
            {container.id === ON_YOU ? words.add : `Put something in ${container.name}`}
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
              tagOf={(entry) => {
                if (entry.unique) {
                  const elsewhere = state.bag.find((candidate) => candidate.item === entry.id)
                  if (!elsewhere) return 'add'
                  return elsewhere.in === container.id ? words.hasIt : where(elsewhere.in)
                }
                if (entry.container) return 'add'
                const have = held.find((candidate) => candidate.item === entry.id)?.count
                return have ? `${words.has} ${have}` : 'add'
              }}
              onAdd={(entry) =>
                act(
                  (current) =>
                    addItem(
                      current,
                      entry.id,
                      entry.name,
                      { id: container.id, name: container.name },
                      { ...entry, newId: newContainerId() },
                      where,
                    ),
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

/** Handing an item to another character at the table: one of a stack, or all of it. */
function GiveSection({
  friends,
  what,
  choice,
  onGive,
}: {
  friends: readonly Friend[]
  /** What goes, as the label says it: `one`, `all 7`, `it`. */
  what: string
  choice?: { all: boolean; count: number; onAll: (all: boolean) => void }
  onGive: (friend: Friend) => void
}) {
  return (
    <div className="grid gap-2">
      <small className="text-muted-foreground text-[13px] font-semibold">Give {what} to</small>
      {choice ? (
        <div className="flex gap-2">
          <PlayButton
            size="sm"
            aria-pressed={!choice.all}
            className={cn(!choice.all && 'border-primary')}
            onClick={() => choice.onAll(false)}
          >
            One
          </PlayButton>
          <PlayButton
            size="sm"
            aria-pressed={choice.all}
            className={cn(choice.all && 'border-primary')}
            onClick={() => choice.onAll(true)}
          >
            All {choice.count}
          </PlayButton>
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {friends.map((friend) => (
          <PlayButton key={friend.key} size="sm" onClick={() => onGive(friend)}>
            <HandHelping aria-hidden /> {friend.name}
          </PlayButton>
        ))}
      </div>
    </div>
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
                  <b className="sheet-story block leading-tight">{entry.name}</b>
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
