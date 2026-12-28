import { useMutation, useQuery } from 'convex/react'
import { Undo2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { ContentRenderer } from '#/components/content-renderer'
import { BagChanges, type TakeBackAsk } from '#/components/dm/bags/bag-changes'
import { ItemCard, type NowActions } from '#/components/dm/bags/bag-parts'
import { BagStories, type StoryRow } from '#/components/dm/bags/bag-stories'
import { BagsNow } from '#/components/dm/bags/bags-now'
import { ItemPageLink } from '#/components/dm/bags/item-page-link'
import { EntityReference } from '#/components/entity-reference'
import { Avatar } from '#/components/ui/avatar'
import { Button } from '#/components/ui/button'
import { Pill } from '#/components/ui/pill'
import { SearchInput } from '#/components/ui/search-input'
import { SegmentedControl, SegmentedControlItem } from '#/components/ui/segmented-control'
import { Select } from '#/components/ui/select'
import campaignItems from '#/data/items/_index'
import vehicleRecords from '#/data/vehicles/_index'
import {
  bagPeriods,
  filterLines,
  logLines,
  periodOf,
  recordedSince,
  stepsOf,
  stepTexts,
  takeBack,
  unrecordedPart,
  whenText,
  type BagWrite,
} from '#/lib/bag-log'
import {
  DM_HOLDING,
  DM_HOLDING_OWNER,
  isShip,
  loggedEntryOf,
  partyShips,
  pcOwner,
  storedSides,
  vehicleOf,
} from '#/lib/bag-owners'
import { resolveRef } from '#/lib/campaign'
import { bagTiles, itemLooks, nowBag } from '#/lib/dm-bag-looks'
import {
  addToBag,
  attuneInBag,
  boardColumn,
  changeCoins,
  changeList,
  changeRowId,
  handCoins,
  handItem,
  itemFactsOf,
  moveInBag,
  newContainerId,
  placesFor,
  refusalOf,
  removeFromBag,
  setCount,
  undoOf,
  type Deed,
  type Holder,
} from '#/lib/dm-bags'
import { goneFromLog, holdersById, type ItemStory } from '#/lib/dm-item-stories'
import { ItemIcon } from '#/lib/item-icons'
import {
  fetchPlayFile,
  PLAY_CATALOGUE_ABOUTS_PATH,
  PLAY_CATALOGUE_PATH,
  type PlayCatalogue,
  type PlayCatalogueAbouts,
} from '#/lib/play-pack'
import { campaignPickablePcs } from '#/lib/play-pickable'
import { ON_YOU } from '#/lib/player-sheet'
import { searchCatalogue, type CatalogueEntry } from '#/lib/player-sheet-catalogue'
import {
  libraryRecords,
  loadLibraryIndex,
  type LibraryIndexRecord,
} from '#/lib/published-library-data'
import { cn } from '#/lib/utils'

import { api } from '../../../convex/_generated/api'
import { LiveStoreProvider } from './live-store-provider'

/** Every bag with a face on the page: the characters', then the party's ships'. */
const OWNERS = [...campaignPickablePcs().map(pcOwner), ...partyShips(vehicleRecords)]
/** Every bag the DM's changes can touch: those, and the DM's own holding area. */
const ALL = [...OWNERS, DM_HOLDING_OWNER]
const NAMES = Object.fromEntries(ALL.map((owner) => [owner.key, owner.short]))

const NO_COINS = { cp: 0, sp: 0, gp: 0, pp: 0 }

/** What the bags page keeps in its URL. */
export type BagsSearch = {
  /** The place on show: what changed, or the items of the past; without it, the bags as they are. */
  place?: 'changes' | 'past'
  /** The period whose changes are listed; the newest when absent. */
  period?: string
  /** The bag that is open, and the one the changes are narrowed to. */
  owner?: string
  /** Part of an item's name, to find it in every bag or among the past items. */
  find?: string
  /** The changes list the DM's own changes with the players'. */
  dm?: true
  /** The changes narrowed to one item, by its id. */
  item?: string
  /** The bags that show on Now, by owner with commas between; all of them without it. */
  show?: string
  /** The slots by kind in each bag, or the whole party's by kind; without it, by container. */
  by?: 'kind' | 'party'
  /** The entry whose card is open on Now: its bag's owner, a bar, and the entry's id. */
  pick?: string
}

type Props = {
  search: BagsSearch
  /** Changes the parts of the URL it names; `undefined` clears one. */
  onSearch: (patch: { [Key in keyof BagsSearch]: BagsSearch[Key] | undefined }) => void
  /** The campaign's sessions, for the periods. */
  sessions: readonly { number: number; date: Date }[]
  /** Every campaign item the party has come across in play. */
  stories: readonly ItemStory[]
}

const PLACES = [
  { place: undefined, name: 'Now' },
  { place: 'changes', name: 'Changes' },
  { place: 'past', name: 'Past items' },
] as const

/**
 * The DM's bags page, in three places: what everyone holds now, to edit, with a holding area of
 * the DM's own; what changed over a period, each change to take back; and the items of the past.
 * Every edit can be undone.
 */
export function BagsScreen(props: Props) {
  return (
    <LiveStoreProvider>
      <Bags {...props} />
    </LiveStoreProvider>
  )
}

type Done = { writes: BagWrite[]; said: string; logged: (string | null)[] }

function Bags({ search, onSearch, sessions, stories }: Props) {
  const sheets = useQuery(api.sheets.all)
  const holds = useQuery(api.holds.all)
  const stored = useQuery(api.sheets.bagLog, { since: 0 })
  const entries = useMemo(() => stored?.map(loggedEntryOf), [stored])
  const send = useMutation(api.sheets.changeSeveral)
  const [catalogue, setCatalogue] = useState<PlayCatalogue>()
  const [now, setNow] = useState(() => Date.now())
  const [abouts, setAbouts] = useState<PlayCatalogueAbouts>({})
  const [library, setLibrary] = useState<readonly LibraryIndexRecord[]>([])
  const [said, setSaid] = useState<{ text: string; refused?: boolean }>()
  const [done, setDone] = useState<readonly Done[]>([])
  const undoing = useRef(false)
  const [ask, setAsk] = useState<TakeBackAsk>()

  useEffect(() => {
    void fetchPlayFile<PlayCatalogue>(PLAY_CATALOGUE_PATH).then(setCatalogue)
    // What each item is, as the players' bag says it.
    void fetchPlayFile<PlayCatalogueAbouts>(PLAY_CATALOGUE_ABOUTS_PATH).then(setAbouts)
  }, [])
  // The library's item entries bring the pictures; the bags show without them until they load.
  useEffect(() => {
    void loadLibraryIndex(['items']).then(() => setLibrary(libraryRecords(['items'])))
  }, [])
  // What was done is said for a moment, so it doesn't stay over the bag; Undo stays in the bar.
  useEffect(() => {
    if (!said) return undefined
    const timer = setTimeout(() => setSaid(undefined), said.refused ? 8000 : 5000)
    return () => clearTimeout(timer)
  }, [said])
  // The newest period starts and ends by the clock, also on a page left open.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(timer)
  }, [])

  const facts = useMemo(() => itemFactsOf(catalogue), [catalogue])
  const looks = useMemo(
    () => itemLooks({ catalogue: catalogue ?? [], items: campaignItems, library }),
    [catalogue, library],
  )
  const periods = useMemo(() => bagPeriods(sessions, now), [sessions, now])
  const period = periodOf(periods, search.period)
  const lines = useMemo(() => logLines(entries ?? []), [entries])

  if (!sheets || !holds || !entries || !catalogue)
    return <p className="text-muted-foreground text-sm">Connecting to the sheets…</p>

  const holder = (owner: string): Holder | undefined => {
    const short = NAMES[owner] ?? owner
    if (isShip(owner)) {
      // A hold nobody has used yet is empty.
      const hold = holds.find((candidate) => candidate.vehicle === vehicleOf(owner))
      return { owner, short, inventory: hold?.inventory ?? [], coins: NO_COINS }
    }
    const sheet = sheets.find((candidate) => candidate.pc === owner)
    return sheet && { owner, short, inventory: sheet.inventory, coins: sheet.coins }
  }
  const find = search.find?.trim() ?? ''
  // A character without a stored sheet has no bag: it is left out of everything but the faces.
  const everyHolder = ALL.flatMap((owner) => holder(owner.key) ?? [])

  // --- Writing ---------------------------------------------------------------------------------

  const write = (writes: readonly BagWrite[], text: string, undone?: Done) => {
    const refusal = refusalOf(writes, everyHolder)
    if (refusal) return setSaid({ text: refusal, refused: true })
    if (undone) undoing.current = true
    send({
      writes: writes.map(({ owner, change, other, undoes }) => ({
        ...storedSides({ owner, ...(other ? { other } : {}) }),
        changes: [change],
        ...(undoes ? { undoes } : {}),
      })),
      source: 'dm',
    })
      .then((logged) => {
        setSaid({ text })
        setDone((before) =>
          undone
            ? before.filter((deed) => deed !== undone)
            : [...before, { writes: [...writes], said: text, logged }],
        )
      })
      .catch(() =>
        setSaid({ text: 'That didn’t save. Nothing was changed. Try it again.', refused: true }),
      )
      .finally(() => {
        if (undone) undoing.current = false
      })
  }
  const act = (deed: Deed | undefined) => {
    if (!deed) return
    if ('refused' in deed) return setSaid({ text: deed.refused, refused: true })
    write(deed.writes, deed.said)
  }
  const undo = () => {
    const last = done.at(-1)
    // A second press while the first is saving would undo it twice.
    if (last && !undoing.current)
      write(undoOf(last.writes, last.logged), `Undone: ${last.said}`, last)
  }
  const on = (owner: string, deedOf: (held: Holder) => Deed | undefined) => {
    const held = holder(owner)
    if (held) act(deedOf(held))
  }
  const kindOf = (owner: string, id: string) => {
    const entry = holder(owner)?.inventory.find((candidate) => candidate.id === id)
    return facts(entry ? `${entry.item.ref}:${entry.item.key}` : id)
  }

  /** Takes back one row of the changes: one thing a logged change did, and nothing else of it. */
  const takeRowBack = (row: string, confirmed: boolean) => {
    const step = lines.flatMap(stepsOf).find((candidate) => changeRowId(candidate) === row)
    if (!step) return
    const bags = Object.fromEntries(
      everyHolder.map((held) => [held.owner, { ...held, name: held.short }]),
    )
    const plan = takeBack(step, bags, facts, newContainerId)
    if (plan.writes.length === 0)
      return setAsk({
        row,
        can: false,
        notes: plan.notes.length ? plan.notes : ['The bags already hold what this would put back.'],
      })
    if (plan.notes.length && !confirmed) return setAsk({ row, can: true, notes: plan.notes })
    setAsk(undefined)
    const whose = step.to
      ? `${NAMES[step.owner] ?? step.owner} to ${NAMES[step.to] ?? step.to}`
      : (NAMES[step.owner] ?? step.owner)
    write(
      plan.writes,
      `Took back ${stepTexts(step, facts)
        .map((text) => text.text)
        .join(', ')} (${whose}, ${whenText(step.at)}).`,
    )
  }

  // --- Now -------------------------------------------------------------------------------------

  /** The entry whose card is open, kept in the address so it is still open after a visit to its page. */
  const bar = search.pick?.indexOf('|') ?? -1
  const picked =
    search.pick && bar > 0
      ? { owner: search.pick.slice(0, bar), id: search.pick.slice(bar + 1) }
      : undefined
  /** The picked entry as its bag holds it now, whatever the find hides; nothing once it is gone. */
  const pickedEntry = (() => {
    const owner = ALL.find((candidate) => candidate.key === picked?.owner)
    const held = owner && holder(owner.key)
    if (!picked || !owner || !held) return undefined
    const column = boardColumn(owner, held, facts)
    const tile = bagTiles(column, looks).find((candidate) => candidate.id === picked.id)
    return (
      tile && {
        face: nowBag(owner, held, facts, looks),
        tile,
        places: placesFor(held, column, tile.id),
      }
    )
  })()

  const actions: NowActions = {
    onAdd: (owner, item) =>
      on(owner, (held) => addToBag(held, item, facts(item), ON_YOU, newContainerId)),
    onCoins: (owner, coin, typed) => on(owner, (held) => changeCoins(held, coin, typed)),
    onHandCoins: (owner, to, coin, typed) =>
      on(owner, (held) => {
        const taker = holder(to)
        return taker && handCoins(held, taker, coin, typed)
      }),
    onCount: (owner, id, count) =>
      on(owner, (held) => setCount(held, id, count, kindOf(owner, id))),
    onRemove: (owner, id, contents) =>
      on(owner, (held) => removeFromBag(held, id, kindOf(owner, id), contents)),
    onMove: (owner, id, to) =>
      on(owner, (held) => {
        const listed = ALL.find((candidate) => candidate.key === owner)
        if (!listed) return undefined
        const into = placesFor(held, boardColumn(listed, held, facts), id).find(
          (candidate) => candidate.id === to,
        )
        return into
          ? moveInBag(held, id, into, kindOf(owner, id))
          : { refused: 'It can’t go there: a container can’t go inside itself.' }
      }),
    onAttune: (owner, id, attuned) =>
      on(owner, (held) => attuneInBag(held, id, attuned, kindOf(owner, id))),
    onHand: (owner, id, to, count, into) =>
      on(owner, (held) => {
        const taker = holder(to)
        const listed = ALL.find((candidate) => candidate.key === to)
        const place =
          taker && listed && into
            ? boardColumn(listed, taker, facts).places.find((candidate) => candidate.id === into)
            : undefined
        return taker && handItem(held, taker, id, count, kindOf(owner, id), place)
      }),
    // The holding area's history is the item's: it is nobody's bag to narrow the changes to.
    onHistory: (owner, item) =>
      onSearch({
        place: 'changes',
        owner: owner === DM_HOLDING ? undefined : owner,
        item,
        dm: true,
        period: 'all',
      }),
  }

  const bags = OWNERS.map((owner) => nowBag(owner, holder(owner.key), facts, looks, find))
  const holding = nowBag(DM_HOLDING_OWNER, holder(DM_HOLDING), facts, looks, find)
  const switchedOn = search.show?.split(',') ?? []
  const bagsOn = bags
    .map((bag) => bag.owner)
    .filter((owner) => switchedOn.length === 0 || switchedOn.includes(owner))
  const foundNow = bags.reduce((sum, bag) => sum + bag.tiles.length, 0) + holding.tiles.length

  const search8 = (query: string) =>
    searchCatalogue(catalogue as readonly CatalogueEntry[], query)
      .slice(0, 8)
      .map((hit) => ({ id: hit.id, name: hit.name, look: looks(hit.id) }))

  // --- Changes ---------------------------------------------------------------------------------

  const inPeriod = period.kind === 'all' ? {} : { period }
  const ofItem = search.item ? { item: search.item } : {}
  const everything = Boolean(search.dm)
  const list = changeList(
    lines,
    filterLines(lines, {
      ...inPeriod,
      ...ofItem,
      ...(search.owner ? { owner: search.owner } : {}),
    }),
    NAMES,
    facts,
    everything,
  )
  const { counts } = changeList(
    lines,
    filterLines(lines, { ...inPeriod, ...ofItem }),
    NAMES,
    facts,
    everything,
  )
  // What the tab says: what players did since the last session that still stands.
  const newest = periods[0]
  const sinceSession = changeList(
    lines,
    newest ? filterLines(lines, { period: newest }) : [],
    NAMES,
    facts,
    false,
  ).entries.filter((entry) => entry.kind === 'row' && !entry.row.takenBack).length
  const since = recordedSince(entries)
  const missing = unrecordedPart(period, since)

  // --- Past items ------------------------------------------------------------------------------

  const heldNow = holdersById(everyHolder)
  const storyIds = new Set(stories.map((story) => story.id))
  const named = (name: string) => name.toLowerCase().includes(find.toLowerCase())
  const pastStories = stories.filter((story) => !heldNow.has(story.id) && named(story.name))
  const goneRows: StoryRow[] = goneFromLog(lines, heldNow, storyIds)
    .map((id) => ({
      id,
      name: facts(id).name,
      page: <ItemPageLink item={id} label={facts(id).name} />,
      seen: 'An ordinary item. Changes has its history.',
    }))
    .filter((row) => named(row.name))
  const storyGroups = [
    {
      label: 'In nobody’s bag',
      rows: [...pastStories.filter((story) => !story.holder).map(storyRow), ...goneRows],
    },
    {
      label: 'With an NPC, a group or a ship',
      rows: pastStories.filter((story) => story.holder).map(storyRow),
    },
  ]
  const pastMatches = find ? pastStories.length + goneRows.length : 0
  const heldStories = stories.filter((story) => heldNow.has(story.id) && named(story.name))

  const shown = search.place

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <SegmentedControl>
          {PLACES.map(({ place, name }) => (
            <SegmentedControlItem
              key={name}
              active={shown === place}
              onClick={() => onSearch({ place })}
              label={
                place === 'changes' && sinceSession
                  ? `${name}: ${sinceSession} by players since the last session`
                  : name
              }
              className="h-8 px-3 py-1.5"
            >
              {name}
              {place === 'changes' && sinceSession ? (
                <Pill className="px-1.5">{sinceSession}</Pill>
              ) : null}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
        {shown === 'changes' ? (
          <Select
            containerClassName="w-full sm:w-72"
            aria-label="Changes in"
            value={period.key}
            onChange={(event) =>
              onSearch({
                period: event.target.value === periods[0]?.key ? undefined : event.target.value,
              })
            }
          >
            {periods.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </Select>
        ) : (
          <SearchInput
            containerClassName="w-full sm:w-72"
            aria-label={shown === 'past' ? 'Find a past item' : 'Find an item in every bag'}
            placeholder={shown === 'past' ? 'Find a past item…' : 'Who has the… rope, potion'}
            value={search.find ?? ''}
            onChange={(event) => onSearch({ find: event.target.value || undefined })}
          />
        )}
        {shown === undefined && find ? (
          <p className="text-sm" aria-live="polite">
            {foundNow ? null : 'Nobody has it.'}
            {pastMatches ? (
              <>
                {' '}
                <button
                  type="button"
                  className={linked}
                  onClick={() => onSearch({ place: 'past' })}
                >
                  {pastMatches} among the past items
                </button>
              </>
            ) : null}
          </p>
        ) : null}
        {done.length ? (
          <Button
            size="sm"
            variant="ghost"
            className="ml-auto"
            title={`Undo: ${done.at(-1)?.said}`}
            onClick={undo}
          >
            <Undo2 aria-hidden className="size-3.5" /> Undo last change
          </Button>
        ) : null}
      </div>

      {shown === 'past' ? (
        <>
          <p className="text-muted-foreground text-sm">
            Special items that came up in play and are in no character’s bag now, and ordinary gear
            that left a bag since bags were recorded.
            {heldStories.length ? (
              <>
                {' '}
                <button
                  type="button"
                  className={linked}
                  onClick={() => onSearch({ place: undefined })}
                >
                  {heldStories.length} more {heldStories.length === 1 ? 'is' : 'are'} in a bag now
                </button>
              </>
            ) : null}
          </p>
          <BagStories
            groups={storyGroups}
            owners={OWNERS.map((owner) => ({ owner: owner.key, name: owner.short }))}
            onAdd={actions.onAdd}
          />
        </>
      ) : shown === 'changes' ? (
        <>
          <p className="text-muted-foreground text-sm">
            {period.kind === 'all'
              ? `Everything since ${whenText(since)}, when bags were first recorded.`
              : `${whenText(period.start)} to ${period.end ? whenText(period.end) : 'now'}.`}
            {missing === 'all'
              ? ` Nothing was recorded then: bags are on record from ${whenText(since)}.`
              : missing === 'start'
                ? ` Bags are on record from ${whenText(since)}, so earlier changes are not here.`
                : ''}
          </p>
          <BagChanges
            list={list}
            looks={{
              faces: [...bags, holding],
              look: looks,
              page: (item) => <ItemPageLink item={item} label="Page" />,
            }}
            counts={counts}
            filters={{
              ...(search.owner ? { owner: search.owner } : {}),
              ...(search.item ? { item: facts(search.item).name } : {}),
              everything,
            }}
            ask={ask}
            onFilter={onSearch}
            onShowItem={(owner, name) =>
              onSearch({
                place: undefined,
                owner: undefined,
                show: owner,
                find: name,
                item: undefined,
              })
            }
            actions={{
              onTakeBack: (row) => takeRowBack(row, false),
              onConfirm: (row) => takeRowBack(row, true),
              onLeave: () => setAsk(undefined),
            }}
            {...(period.kind === 'all' ? {} : { wider: () => onSearch({ period: 'all' }) })}
          />
        </>
      ) : (
        <BagsNow
          bags={bags}
          holding={holding}
          shown={bagsOn}
          onShow={(owners) => onSearch({ show: owners?.join(',') })}
          by={search.by ?? 'container'}
          onBy={(by) => onSearch({ by: by === 'container' ? undefined : by })}
          picked={pickedEntry && picked}
          finding={Boolean(find)}
          search={search8}
          card={
            pickedEntry ? (
              <ItemCard
                key={`${pickedEntry.face.owner}:${pickedEntry.tile.id}`}
                {...pickedEntry}
                {...(abouts[pickedEntry.tile.item] ? { about: abouts[pickedEntry.tile.item] } : {})}
                page={<ItemPageLink item={pickedEntry.tile.item} label="Open its page" />}
                where={pickedEntry.face.holding ? 'In your holding area' : pickedEntry.face.name}
                keptWhere={
                  pickedEntry.face.holding
                    ? 'in your holding area'
                    : pickedEntry.face.ship
                      ? 'in the hold'
                      : `on ${pickedEntry.face.name}`
                }
                giveLabel={(other) =>
                  other.holding
                    ? `Take ${pickedEntry.tile.name} into your holding area`
                    : `Give ${pickedEntry.tile.name} to ${other.name}`
                }
                others={[...bags, holding].filter(
                  (bag) => !bag.missing && bag.owner !== pickedEntry.face.owner,
                )}
                actions={actions}
                onClose={() => onSearch({ pick: undefined })}
              />
            ) : undefined
          }
          onPick={(entry) => onSearch({ pick: `${entry.owner}|${entry.id}` })}
          actions={actions}
        />
      )}

      {said ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-3">
          <output
            className={cn(
              'bg-card pointer-events-auto flex max-w-xl items-center gap-2 rounded-xl border-2 px-3 py-2 text-sm shadow-lg',
              said.refused ? 'border-red-500/70' : 'border-border',
            )}
          >
            <span>{said.text}</span>
            {done.length && !said.refused ? (
              <Button size="sm" onClick={undo}>
                <Undo2 aria-hidden className="size-3.5" /> Undo
              </Button>
            ) : null}
            <Button
              size="sm"
              variant="ghost"
              aria-label="Close this message"
              onClick={() => setSaid(undefined)}
            >
              Close
            </Button>
          </output>
        </div>
      ) : null}
    </div>
  )
}

const linked = 'cursor-pointer font-semibold underline underline-offset-2'

/** A past item's story as the list shows it: its picture, when it turned up and who has it. */
function storyRow(story: ItemStory): StoryRow {
  const holder = story.holder && resolveRef(story.holder)
  return {
    id: story.id,
    name: story.name,
    slug: story.slug,
    picture: story.avatar ? (
      <Avatar src={story.avatar} sizes="36px" maxWidth={128} className="size-9" />
    ) : (
      <ItemIcon icon={story.icon} className="size-9 p-1" />
    ),
    ...(holder ? { where: <EntityReference kind={holder.kind} slug={holder.slug} /> } : {}),
    seen: (
      <>
        {story.first.session === story.last.session
          ? `Session ${story.first.session}`
          : `Sessions ${story.first.session} to ${story.last.session}`}
        . Last in <EntityReference kind="event" slug={story.last.event} />
      </>
    ),
    ...(story.notes ? { notes: <ContentRenderer content={story.notes} /> } : {}),
  }
}
