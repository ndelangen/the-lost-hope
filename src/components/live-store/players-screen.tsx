import { useMutation, useQuery } from 'convex/react'
import { useEffect, useState } from 'react'

import { PcEffectsPanel } from '#/components/dm/players/effects-panel'
import { PcBuyPanel, PcGivePanel } from '#/components/dm/players/give-panel'
import { PartyStrip } from '#/components/dm/players/party-strip'
import { PartyHeading, PcRow, PcRowWithout, type PcPanel } from '#/components/dm/players/pc-row'
import {
  coinGift,
  effectChoices,
  effectOfChoice,
  itemGift,
  partyRows,
  tokenPurchase,
  type PartyRow,
} from '#/lib/dm-party'
import {
  fetchPlayFile,
  PLAY_CATALOGUE_PATH,
  playPackPath,
  type PlayCatalogue,
  type PlayPack,
} from '#/lib/play-pack'
import { campaignPickablePcs } from '#/lib/play-pickable'
import { searchCatalogue, type CatalogueEntry } from '#/lib/player-sheet-catalogue'

import { api } from '../../../convex/_generated/api'
import type { SheetChange } from '../../../convex/model'
import { LiveStoreProvider } from './live-store-provider'
import { PcHoldings } from './pc-holdings'

const PCS = campaignPickablePcs().filter((pc) => pc.playable)

/** A container the DM hands over gets an id of its own; anything else joins a stack. */
const newContainerId = () => `c-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/** Every playable PC's pack, by key: undefined while it is fetched, null when it can't be read. */
function usePacks() {
  const [packs, setPacks] = useState<Record<string, PlayPack | null>>({})
  useEffect(() => {
    let current = true
    for (const { key } of PCS) {
      fetchPlayFile<PlayPack | null>(playPackPath(key))
        .catch(() => null)
        .then((pack) => current && setPacks((loaded) => ({ ...loaded, [key]: pack })))
    }
    return () => {
      current = false
    }
  }, [])
  return packs
}

/** The party's live sheets as the DM reads them, or undefined until the store answers. */
function useParty() {
  const sheets = useQuery(api.sheets.all)
  const packs = usePacks()
  return { sheets, packs, rows: sheets ? partyRows(PCS, sheets, packs) : undefined }
}

const CONNECTING = <p className="text-muted-foreground text-sm">Connecting to the sheets…</p>

/** The party at a glance, for the dashboard. */
export function LivePartyStrip() {
  return (
    <LiveStoreProvider>
      <Strip />
    </LiveStoreProvider>
  )
}

function Strip() {
  const { rows } = useParty()
  return rows ? <PartyStrip rows={rows} /> : null
}

type Open = { pc: string; panel: PcPanel }

type ScreenProps = {
  /** The PC whose panel is open under their row. */
  open: Open | undefined
  onOpen: (open: Open | undefined) => void
}

/**
 * The DM's players screen: every PC's live sheet to read, and what the DM adds to it (effects,
 * treasure, Heroic Inspiration, exhaustion, tokens). Hit points and what is spent are the
 * player's own and only shown.
 */
export function PlayersScreen(props: ScreenProps) {
  return (
    <LiveStoreProvider>
      <Party {...props} />
    </LiveStoreProvider>
  )
}

function Party({ open, onOpen }: ScreenProps) {
  const { sheets, packs, rows } = useParty()
  const change = useMutation(api.sheets.change)
  const addEffect = useMutation(api.sheets.addEffect)
  const removeEffect = useMutation(api.sheets.removeEffect)
  const setHidden = useMutation(api.sheets.setHidden)
  const [catalogue, setCatalogue] = useState<PlayCatalogue>()
  const [said, setSaid] = useState<{ pc: string; text: string }>()
  const wantsItems = open?.panel === 'give' || open?.panel === 'buy'
  useEffect(() => {
    if (wantsItems) void fetchPlayFile<PlayCatalogue>(PLAY_CATALOGUE_PATH).then(setCatalogue)
  }, [wantsItems])

  if (!rows) return CONNECTING

  const search = catalogue
    ? (query: string) => searchCatalogue(catalogue as readonly CatalogueEntry[], query).slice(0, 8)
    : undefined
  const apply = (pc: string, changes: SheetChange) =>
    change({ pc, changes: [changes] }).catch((error: unknown) =>
      setSaid({ pc, text: `That didn’t save: ${(error as Error).message}` }),
    )
  /** Hands over what a gift or purchase worked out, and says what happened. */
  const hand = (
    pc: string,
    gift: { change: SheetChange; said: string } | { refused: string } | undefined,
  ) => {
    if (!gift) return
    if ('refused' in gift) return setSaid({ pc, text: gift.refused })
    void change({ pc, changes: [gift.change] })
      .then(() => setSaid({ pc, text: gift.said }))
      .catch(() => setSaid({ pc, text: 'That didn’t save. Nothing was given or taken.' }))
  }

  const row = (entry: PartyRow) => {
    if (entry.status !== 'ready')
      return (
        <PcRowWithout key={entry.pc} pc={entry.pc} name={entry.name} avatar={entry.avatar}>
          {entry.status === 'loading'
            ? 'Reading their sheet…'
            : 'No sheet yet. It starts when the player (or you, with Play as) first opens it.'}
        </PcRowWithout>
      )
    const { view } = entry
    const { pc, name } = view
    const panel = open?.pc === pc ? open.panel : undefined
    const inventory = sheets?.find((sheet) => sheet.pc === pc)?.inventory ?? []
    const pack = packs[pc]
    const spoken = said?.pc === pc ? said.text : undefined
    return (
      <PcRow
        key={pc}
        view={view}
        open={panel}
        onOpen={(next) => {
          setSaid(undefined)
          onOpen(panel === next ? undefined : { pc, panel: next })
        }}
        onInspire={(inspired) => void apply(pc, { set: { heroicInspiration: inspired } })}
        onStep={(count, by) => void apply(pc, { step: { [count]: by } })}
      >
        {panel === 'effects' && pack ? (
          <PcEffectsPanel
            name={name}
            effects={view.effects}
            choices={effectChoices(pack)}
            onAdd={(choice, hidden) => {
              const effect = effectOfChoice(choice, hidden)
              if (effect) void addEffect({ pc, effect })
            }}
            onHide={(id, hidden) => void setHidden({ pc, id, hidden })}
            onEnd={(id) => void removeEffect({ pc, id })}
          />
        ) : panel === 'give' ? (
          <PcGivePanel
            name={name}
            search={search}
            onGiveItem={(item) => hand(pc, itemGift(item, inventory, name, newContainerId))}
            onGiveCoins={(amount, coin) => hand(pc, coinGift(amount, coin, name))}
            said={spoken}
            held={<PcHoldings pc={pc} />}
          />
        ) : panel === 'buy' ? (
          <PcBuyPanel
            name={name}
            tokens={view.dmTokens}
            search={search}
            onBuy={(item, price) =>
              hand(pc, tokenPurchase(item, price, view, inventory, newContainerId))
            }
            said={spoken}
          />
        ) : null}
      </PcRow>
    )
  }

  return (
    <div className="@container grid gap-2">
      <PartyHeading />
      <ul className="grid gap-2.5">{rows.map(row)}</ul>
    </div>
  )
}
