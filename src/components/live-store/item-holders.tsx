import { useState, type ReactNode } from 'react'

import { EntityReference } from '#/components/entity-reference'
import { Button } from '#/components/ui/button'
import pcRecords from '#/data/pcs/_index'
import vehicleRecords from '#/data/vehicles/_index'
import type { EntityRef } from '#/definitions/kind'
import { shipHolds } from '#/lib/bag-owners'
import { canSaveRecords, saveRecordEdits, type RecordEdit } from '#/lib/dev-records'
import { campaignPickablePcs } from '#/lib/play-pickable'
import { sheetFor } from '#/lib/player-sheet-build'

import { api } from '../../../convex/_generated/api'
import { ON_YOU, stackId } from '../../../convex/model'
import { LiveStoreProvider, useStoreMutation, useStoreQuery } from './live-store-provider'

type ItemHoldersProps = {
  /** The campaign item, by its key. */
  item: string
  /** What shows when no PC holds it and it is in no hold. */
  fallback: ReactNode
}

/** The PCs who hold a campaign item and the ships with it in the hold, read live. */
export function ItemHolders(props: ItemHoldersProps) {
  return (
    <LiveStoreProvider>
      <HolderList {...props} />
    </LiveStoreProvider>
  )
}

function HolderList({ item, fallback }: ItemHoldersProps) {
  const pcs = useStoreQuery(api.sheets.holders, { item: { ref: 'item', key: item } })
  const holds = useStoreQuery(api.holds.all, {})
  if (!pcs || !holds) return <p className="text-muted-foreground text-sm">Checking…</p>
  const ships = shipHolds(holds)
    .map(({ vehicle, inventory }) => ({
      vehicle,
      count: inventory
        .filter((entry) => entry.item.ref === 'item' && entry.item.key === item)
        .reduce((total, entry) => total + entry.count, 0),
    }))
    .filter(({ count }) => count > 0)
  if (pcs.length === 0 && ships.length === 0) return fallback
  return (
    <ul className="grid gap-1">
      {pcs.map(({ pc, count }) => (
        <Holder key={pc} kind="pc" id={pc} records={pcRecords} count={count} />
      ))}
      {ships.map(({ vehicle, count }) => (
        <Holder key={vehicle} kind="vehicle" id={vehicle} records={vehicleRecords} count={count} />
      ))}
    </ul>
  )
}

/** A holder by registry key, linked to their page, with how many they hold. */
function Holder({
  kind,
  id,
  records,
  count,
}: {
  kind: 'pc' | 'vehicle'
  id: string
  records: Readonly<Record<string, { slug: string }>>
  count: number
}) {
  const record = Object.hasOwn(records, id) ? records[id] : undefined
  return (
    <li className="flex items-baseline gap-1.5 text-sm">
      {record ? <EntityReference kind={kind} slug={record.slug} /> : <span>{id}</span>}
      {count > 1 ? <span className="text-muted-foreground">×{count}</span> : null}
    </li>
  )
}

type DmItemHoldersProps = {
  item: string
  /** The NPC or group the data has holding it, cleared when a PC is given it. */
  owner: EntityRef | null
  carrier: EntityRef | null
}

/**
 * The DM's view of who holds a campaign item: the PCs and ships from the live store, and in dev a way to
 * give it to one, which takes it from its NPC holder in the data at the same time.
 */
export function DmItemHolders(props: DmItemHoldersProps) {
  return (
    <LiveStoreProvider>
      <div className="grid gap-2">
        <HolderList
          item={props.item}
          fallback={<p className="text-muted-foreground text-sm">Nobody in the party</p>}
        />
        {canSaveRecords ? <GiveToPc {...props} /> : null}
      </div>
    </LiveStoreProvider>
  )
}

const PCS = campaignPickablePcs()

function GiveToPc({ item, owner, carrier }: DmItemHoldersProps) {
  const create = useStoreMutation(api.sheets.create)
  const change = useStoreMutation(api.sheets.change)
  const [pc, setPc] = useState('')
  const [state, setState] = useState<{ busy?: boolean; error?: string }>({})

  async function give() {
    const sheet = sheetFor(pc)
    if (!sheet) return
    setState({ busy: true })
    try {
      await create({
        pc,
        hp: sheet.maxHp,
        prepared: sheet.startsPrepared.map((key) => ({ ref: 'spell' as const, key })),
      })
      const ref = { ref: 'item' as const, key: item }
      await change({
        pc,
        source: 'dm',
        changes: [{ items: [{ id: stackId(ref, ON_YOU), item: ref, in: ON_YOU, by: 1 }] }],
      })
      const edits: RecordEdit[] = [
        ...(owner
          ? [{ op: 'set' as const, path: ['currentOwner'], value: null, expected: owner }]
          : []),
        ...(carrier
          ? [{ op: 'set' as const, path: ['carriedBy'], value: null, expected: carrier }]
          : []),
      ]
      if (edits.length) await saveRecordEdits('item', item, edits)
      setState({})
      setPc('')
    } catch (error) {
      setState({ error: error instanceof Error ? error.message : String(error) })
    }
  }

  return (
    <div className="grid gap-1">
      <div className="grid gap-2">
        <select
          aria-label="Give to"
          value={pc}
          onChange={(event) => setPc(event.target.value)}
          className="border-border bg-background h-8 min-w-0 rounded-md border px-2 text-sm"
        >
          <option value="">Give to…</option>
          {PCS.map((entry) => (
            <option key={entry.key} value={entry.key}>
              {entry.name}
            </option>
          ))}
        </select>
        <Button size="sm" disabled={!pc || state.busy} onClick={() => void give()}>
          Give
        </Button>
      </div>
      {state.error ? <p className="text-destructive text-xs">{state.error}</p> : null}
    </div>
  )
}
