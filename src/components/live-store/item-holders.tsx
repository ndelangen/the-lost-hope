import { useMutation, useQuery } from 'convex/react'
import { useState, type ReactNode } from 'react'

import { EntityReference } from '#/components/entity-reference'
import { Button } from '#/components/ui/button'
import pcRecords from '#/data/pcs/_index'
import type { EntityRef } from '#/definitions/kind'
import { canSaveRecords, saveRecordEdits, type RecordEdit } from '#/lib/dev-records'
import { campaignPickablePcs } from '#/lib/play-pickable'
import { sheetFor } from '#/lib/player-sheet-build'

import { api } from '../../../convex/_generated/api'
import { ON_YOU, stackId } from '../../../convex/model'
import { LiveStoreProvider } from './live-store-provider'

type ItemHoldersProps = {
  /** The campaign item, by its key. */
  item: string
  /** What shows when no PC holds it. */
  fallback: ReactNode
}

/** The PCs who hold a campaign item, read live from their sheets. */
export function ItemHolders(props: ItemHoldersProps) {
  return (
    <LiveStoreProvider>
      <HolderList {...props} />
    </LiveStoreProvider>
  )
}

function HolderList({ item, fallback }: ItemHoldersProps) {
  const holders = useQuery(api.sheets.holders, { item: { ref: 'item', key: item } })
  if (holders === undefined) return <p className="text-muted-foreground text-sm">Checking…</p>
  if (holders.length === 0) return fallback
  return (
    <ul className="grid gap-1">
      {holders.map(({ pc, count }) => (
        <li key={pc} className="flex items-baseline gap-1.5 text-sm">
          <PcLink pc={pc} />
          {count > 1 ? <span className="text-muted-foreground">×{count}</span> : null}
        </li>
      ))}
    </ul>
  )
}

/** A PC by registry key, linked to their page. */
function PcLink({ pc }: { pc: string }) {
  const record = Object.hasOwn(pcRecords, pc)
    ? (pcRecords as Readonly<Record<string, { slug: string; name: string }>>)[pc]
    : undefined
  return record ? <EntityReference kind="pc" slug={record.slug} /> : <span>{pc}</span>
}

type DmItemHoldersProps = {
  item: string
  /** The NPC or group the data has holding it, cleared when a PC is given it. */
  owner: EntityRef | null
  carrier: EntityRef | null
}

/**
 * The DM's view of who holds a campaign item: the PCs from their live sheets, and in dev a way to
 * give it to one, which takes it from its NPC holder in the data at the same time.
 */
export function DmItemHolders(props: DmItemHoldersProps) {
  return (
    <LiveStoreProvider>
      <div className="grid gap-2">
        <HolderList
          item={props.item}
          fallback={<p className="text-muted-foreground text-sm">No PC</p>}
        />
        {canSaveRecords ? <GiveToPc {...props} /> : null}
      </div>
    </LiveStoreProvider>
  )
}

const PCS = campaignPickablePcs().filter((pc) => pc.playable)

function GiveToPc({ item, owner, carrier }: DmItemHoldersProps) {
  const create = useMutation(api.sheets.create)
  const change = useMutation(api.sheets.change)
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
