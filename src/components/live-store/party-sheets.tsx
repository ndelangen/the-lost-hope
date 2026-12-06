import { useMutation, useQuery } from 'convex/react'
import { Eye, EyeOff, Gamepad2, Gift, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'

import { Avatar } from '#/components/ui/avatar'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Pill } from '#/components/ui/pill'
import { Select } from '#/components/ui/select'
import { dmPcView, type DmPcView } from '#/lib/dm-party'
import {
  fetchPlayFile,
  PLAY_CATALOGUE_PATH,
  playPackPath,
  type PlayCatalogue,
  type PlayPack,
} from '#/lib/play-pack'
import { campaignPickablePcs } from '#/lib/play-pickable'
import { COIN_NAMES, COINS, type Coin } from '#/lib/player-sheet'
import { searchCatalogue, type CatalogueEntry } from '#/lib/player-sheet-catalogue'
import { itemRefOf } from '#/lib/player-sheet-store'
import { CONDITION_KEYS, rules } from '#/lib/rules'
import { cn } from '#/lib/utils'

import { api } from '../../../convex/_generated/api'
import { ON_YOU, stackId, type InventoryEntry, type Sheet } from '../../../convex/model'
import { LiveStoreProvider } from './live-store-provider'

const PCS = campaignPickablePcs().filter((pc) => pc.playable)

/** Where the DM opens a PC's own sheet, to play an absent player's character. */
export const playAsPath = (pc: string) => `/play?pc=${encodeURIComponent(pc)}`

/**
 * Every PC's live sheet for the DM: hit points, what is on them (hidden effects too) and what they
 * have left, read from the store as the players change it. The DM's changes go straight to the
 * store and win: hit points are set, not stepped.
 */
export function PartySheets() {
  return (
    <LiveStoreProvider>
      <Sheets />
    </LiveStoreProvider>
  )
}

function Sheets() {
  const sheets = useQuery(api.sheets.all)
  const [catalogue, setCatalogue] = useState<PlayCatalogue>()
  useEffect(() => {
    void fetchPlayFile<PlayCatalogue>(PLAY_CATALOGUE_PATH).then(setCatalogue)
  }, [])
  return (
    <section aria-labelledby="party-sheets" className="grid gap-3">
      <h2 id="party-sheets" className="text-xl font-bold">
        Party sheets
      </h2>
      {sheets === undefined ? (
        <p className="text-muted-foreground text-sm">Connecting to the sheets…</p>
      ) : (
        <div className="grid gap-3 xl:grid-cols-2">
          {PCS.map((pc) => {
            const stored = sheets.find((sheet) => sheet.pc === pc.key)
            return stored ? (
              <PcSheet key={pc.key} sheet={stored} catalogue={catalogue} />
            ) : (
              <p key={pc.key} className="text-muted-foreground text-sm">
                {pc.name} hasn’t opened their sheet yet.
              </p>
            )
          })}
        </div>
      )}
    </section>
  )
}

/** A PC's play pack: the limits and names their sheet is read with. */
function usePack(pc: string) {
  const [pack, setPack] = useState<PlayPack | null>()
  useEffect(() => {
    let current = true
    fetchPlayFile<PlayPack | null>(playPackPath(pc))
      .then((loaded) => current && setPack(loaded))
      .catch(() => current && setPack(null))
    return () => {
      current = false
    }
  }, [pc])
  return pack
}

function PcSheet({
  sheet,
  catalogue,
}: {
  sheet: Sheet & { _id: string; _creationTime: number }
  catalogue: PlayCatalogue | undefined
}) {
  const pack = usePack(sheet.pc)
  if (!pack) return null
  // oxlint-disable-next-line no-underscore-dangle -- Convex names every document's own fields so
  const { _id, _creationTime, pc, updatedAt: _updatedAt, ...fields } = sheet
  return (
    <PcCard view={dmPcView(pc, fields, pack)} pack={pack}>
      <DmGifts pc={pc} name={pack.sheet.name} inventory={fields.inventory} catalogue={catalogue} />
    </PcCard>
  )
}

const CONDITIONS = CONDITION_KEYS.map((key) => ({ key, name: rules[key].name }))

function PcCard({
  view,
  pack,
  children,
}: {
  view: DmPcView
  pack: PlayPack
  /** More the DM can do for this PC, below what is on them. */
  children?: ReactNode
}) {
  const set = useMutation(api.sheets.set)
  const addEffect = useMutation(api.sheets.addEffect)
  const removeEffect = useMutation(api.sheets.removeEffect)
  const setHidden = useMutation(api.sheets.setHidden)
  const [hp, setHp] = useState('')
  const [adding, setAdding] = useState('')
  const [hidden, setHiddenNew] = useState(false)
  const percent = Math.round((view.hp / Math.max(1, view.maxHp)) * 100)

  const saveHp = () => {
    const value = Math.floor(Number(hp))
    if (!hp || !Number.isFinite(value) || value < 0) return
    void set({ pc: view.pc, fields: { hp: Math.min(value, view.maxHp) } })
    setHp('')
  }
  const add = () => {
    const [ref, key] = adding.split(':') as ['rule' | 'effect', string]
    if (!key) return
    void addEffect({
      pc: view.pc,
      effect: { about: { ref, key }, source: 'dm', hiddenFromPlayer: hidden },
    })
    setAdding('')
    setHiddenNew(false)
  }

  return (
    <article className="border-border bg-card grid content-start gap-3 rounded-2xl border-2 p-3">
      <header className="flex items-center gap-2.5">
        {view.avatar ? (
          <Avatar src={view.avatar} sizes="40px" maxWidth={128} className="size-10" />
        ) : null}
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold">{view.name}</h3>
          <p className="text-muted-foreground text-xs">
            {[
              view.concentration ? `Concentrating on ${view.concentration}` : undefined,
              view.exhaustion ? `Exhaustion ${view.exhaustion}` : undefined,
              view.inspiration ? 'Heroic Inspiration' : undefined,
            ]
              .filter(Boolean)
              .join(' · ') || 'Nothing to track'}
          </p>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => window.open(playAsPath(view.pc), '_blank')}
        >
          <Gamepad2 aria-hidden className="size-4" /> Play as
        </Button>
      </header>

      <div className="grid gap-1.5">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold tabular-nums">{view.hp}</span>
          <span className="text-muted-foreground tabular-nums">/ {view.maxHp} HP</span>
          {view.temp ? (
            <span className="text-sky-700 tabular-nums dark:text-sky-400">+{view.temp} temp</span>
          ) : null}
          {view.down ? (
            <Pill variant="warning" className="ml-auto">
              {view.down === 'dying'
                ? `Dying · ${view.deathSaves.successes}✓ ${view.deathSaves.failures}✗`
                : view.down === 'stable'
                  ? 'Stable'
                  : 'Dead'}
            </Pill>
          ) : null}
        </div>
        <div className="bg-muted h-2 overflow-hidden rounded-full">
          <div
            className={cn(
              'h-full rounded-full',
              percent > 50 ? 'bg-emerald-500' : percent > 25 ? 'bg-amber-500' : 'bg-red-500',
            )}
            style={{ width: `${percent}%` }}
          />
        </div>
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            saveHp()
          }}
        >
          <Input
            inputMode="numeric"
            aria-label={`Set ${view.name}’s hit points`}
            placeholder="Set HP to…"
            value={hp}
            onChange={(event) => setHp(event.target.value.replace(/\D/g, ''))}
            className="h-8 w-32"
          />
          <Button size="sm" type="submit" disabled={!hp}>
            Set HP
          </Button>
        </form>
      </div>

      <div className="grid gap-1.5">
        <h4 className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
          On them
        </h4>
        {view.effects.length ? (
          <ul className="grid gap-1">
            {view.effects.map((effect) => (
              <li key={effect.id} className="flex items-center gap-2 text-sm">
                <span className={cn('min-w-0 flex-1', effect.hidden && 'text-muted-foreground')}>
                  <b className="font-semibold">{effect.name}</b>{' '}
                  <span className="text-muted-foreground text-xs">
                    {effect.by === 'dm' ? 'by you' : 'by the player'} · {effect.duration}
                  </span>
                </span>
                {effect.hidden ? <Pill variant="outline">Hidden</Pill> : null}
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={
                    effect.hidden ? `Show ${effect.name} to the player` : `Hide ${effect.name}`
                  }
                  title={effect.hidden ? 'Show to the player' : 'Hide from the player'}
                  onClick={() =>
                    void setHidden({ pc: view.pc, id: effect.id, hidden: !effect.hidden })
                  }
                >
                  {effect.hidden ? <Eye aria-hidden /> : <EyeOff aria-hidden />}
                </Button>
                <Button
                  size="icon"
                  variant="danger"
                  aria-label={`End ${effect.name}`}
                  title="End it"
                  onClick={() => void removeEffect({ pc: view.pc, id: effect.id })}
                >
                  <X aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-sm">Nothing.</p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Select
            aria-label={`Put an effect on ${view.name}`}
            value={adding}
            onChange={(event) => setAdding(event.target.value)}
            containerClassName="min-w-40 flex-1"
            className="h-8"
          >
            <option value="">Put an effect on them…</option>
            <optgroup label="Conditions">
              {CONDITIONS.map((condition) => (
                <option key={condition.key} value={`rule:${condition.key}`}>
                  {condition.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Campaign effects">
              {Object.entries(pack.effects).map(([key, effect]) => (
                <option key={key} value={`effect:${key}`}>
                  {effect.name}
                </option>
              ))}
            </optgroup>
          </Select>
          <label className="flex items-center gap-1.5 text-sm">
            <input
              type="checkbox"
              checked={hidden}
              onChange={(event) => setHiddenNew(event.target.checked)}
            />
            Hidden
          </label>
          <Button size="sm" disabled={!adding} onClick={add}>
            Add
          </Button>
        </div>
      </div>

      {children}

      {view.resources.length ? (
        <ul className="flex flex-wrap gap-1.5">
          {view.resources.map((resource) => (
            <li
              key={resource.name}
              className={cn(
                'border-border rounded-lg border px-2 py-0.5 text-xs',
                resource.left === 0 && 'text-muted-foreground line-through',
              )}
            >
              {resource.name}{' '}
              <b className="tabular-nums">
                {resource.left}/{resource.max}
              </b>
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  )
}

/** A container the DM hands over gets an id of its own; anything else joins a stack. */
const newContainerId = () => `c-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/** The DM gives a PC an item from the campaign's list, or coins: they land on the character. */
function DmGifts({
  pc,
  name,
  inventory,
  catalogue,
}: {
  pc: string
  name: string
  inventory: readonly InventoryEntry[]
  catalogue: PlayCatalogue | undefined
}) {
  const change = useMutation(api.sheets.change)
  const [query, setQuery] = useState('')
  const [amount, setAmount] = useState('')
  const [coin, setCoin] = useState<Coin>('gp')
  const [said, setSaid] = useState('')
  const hits =
    query.trim() && catalogue
      ? searchCatalogue(catalogue as readonly CatalogueEntry[], query).slice(0, 6)
      : []

  const giveItem = (entry: Omit<CatalogueEntry, 'about'>) => {
    const item = itemRefOf(entry.id)
    if (
      entry.unique &&
      inventory.some((held) => `${held.item.ref}:${held.item.key}` === entry.id)
    ) {
      setSaid(`${name} already has ${entry.name}.`)
      return
    }
    const id = entry.container ? newContainerId() : stackId(item, ON_YOU)
    void change({ pc, changes: [{ items: [{ id, item, in: ON_YOU, by: 1 }] }] })
      .then(() => setSaid(`Gave ${entry.name} to ${name}.`))
      .catch(() => setSaid(`${entry.name} couldn’t be given.`))
    setQuery('')
  }
  const giveCoins = () => {
    const count = Math.floor(Number(amount))
    if (!(count > 0)) return
    void change({ pc, changes: [{ coins: { [coin]: count } }] })
      .then(() => setSaid(`Gave ${count} ${COIN_NAMES[coin].toLowerCase()} to ${name}.`))
      .catch(() => setSaid('The coins couldn’t be given.'))
    setAmount('')
  }

  return (
    <div className="grid gap-1.5">
      <h4 className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
        Give them
      </h4>
      <Input
        type="search"
        aria-label={`Give ${name} an item`}
        placeholder={catalogue ? 'An item…' : 'Loading the item list…'}
        disabled={!catalogue}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="h-8"
      />
      {hits.length ? (
        <ul className="flex flex-wrap gap-1.5">
          {hits.map((entry) => (
            <li key={entry.id}>
              <Button size="sm" onClick={() => giveItem(entry)}>
                <Gift aria-hidden className="size-4" /> {entry.name}
              </Button>
            </li>
          ))}
        </ul>
      ) : query.trim() && catalogue ? (
        <p className="text-muted-foreground text-sm">Nothing on the list matches.</p>
      ) : null}
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          giveCoins()
        }}
      >
        <Input
          inputMode="numeric"
          aria-label={`Coins for ${name}`}
          placeholder="Coins…"
          value={amount}
          onChange={(event) => setAmount(event.target.value.replace(/\D/g, ''))}
          className="h-8 w-24"
        />
        <Select
          aria-label="Which coins"
          value={coin}
          onChange={(event) => setCoin(event.target.value as Coin)}
          containerClassName="w-28"
          className="h-8"
        >
          {COINS.map((kind) => (
            <option key={kind} value={kind}>
              {COIN_NAMES[kind]}
            </option>
          ))}
        </Select>
        <Button size="sm" type="submit" disabled={!amount}>
          Give
        </Button>
      </form>
      {said ? <output className="text-muted-foreground block text-sm">{said}</output> : null}
    </div>
  )
}
