import { Link } from '@tanstack/react-router'
import { useQuery } from 'convex/react'
import { useEffect, useState } from 'react'

import { ItemReference } from '#/components/item-reference'
import { Stack } from '#/components/ui/layout'
import itemRecords from '#/data/items/_index'
import { catalogRecordFor } from '#/lib/item-view'
import { loadLibraryIndex } from '#/lib/published-library-data'

import { api } from '../../../convex/_generated/api'
import type { InventoryEntry } from '../../../convex/model'
import { LiveStoreProvider } from './live-store-provider'

/** What a PC holds right now, read live from their sheet: their items and their coins. */
export function PcHoldings({ pc }: { pc: string }) {
  return (
    <LiveStoreProvider>
      <Holdings pc={pc} />
    </LiveStoreProvider>
  )
}

/** Coins as a purse line, the biggest first. */
const COINS = ['pp', 'gp', 'sp', 'cp'] as const

function Holdings({ pc }: { pc: string }) {
  const sheet = useQuery(api.sheets.get, { pc })
  const libraryLoaded = useLibraryIndex(
    sheet?.inventory.some((entry) => entry.item.ref !== 'item') ?? false,
  )
  if (!sheet) return null
  const purse = COINS.filter((kind) => sheet.coins[kind] > 0)
    .map((kind) => `${sheet.coins[kind].toLocaleString('en')} ${kind}`)
    .join(' · ')
  if (sheet.inventory.length === 0 && !purse) return null

  return (
    <Stack as="section" gap="md">
      <h2 className="text-muted-foreground text-sm font-semibold tracking-wider uppercase">
        Holds
      </h2>
      {purse ? <p className="text-sm font-medium">{purse}</p> : null}
      {sheet.inventory.length > 0 ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {sheet.inventory.map((entry) => (
            <li
              key={`${entry.item.ref}:${entry.item.key}`}
              className="border-border bg-card flex items-baseline gap-2 rounded-lg border px-3 py-2 text-sm"
            >
              <HeldItem entry={entry} libraryLoaded={libraryLoaded} />
              {entry.count > 1 ? (
                <span className="text-muted-foreground tabular-nums">×{entry.count}</span>
              ) : null}
              {entry.attuned ? (
                <span className="text-muted-foreground ml-auto text-xs">Attuned</span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </Stack>
  )
}

/** Loads the library's item list once a sheet holds a library item, to name it. */
function useLibraryIndex(needed: boolean) {
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    if (!needed || loaded) return
    let current = true
    void loadLibraryIndex(['items']).then(() => current && setLoaded(true))
    return () => {
      current = false
    }
  }, [needed, loaded])
  return loaded
}

function HeldItem({ entry, libraryLoaded }: { entry: InventoryEntry; libraryLoaded: boolean }) {
  const { ref, key } = entry.item
  if (ref === 'item') {
    const item = Object.hasOwn(itemRecords, key)
      ? (itemRecords as Readonly<Record<string, { slug: string; name: string }>>)[key]
      : undefined
    return item ? (
      <ItemReference slug={item.slug} className="font-medium" />
    ) : (
      <span className="font-medium">{key}</span>
    )
  }
  const record = libraryLoaded ? catalogRecordFor({ ref, key })?.record : undefined
  return record ? (
    <Link
      to="/library/$type/$slug"
      params={{ type: 'items', slug: record.slug }}
      className="font-medium underline-offset-4 hover:underline"
    >
      {record.name}
    </Link>
  ) : (
    <span className="font-medium">{key.replaceAll('_', ' ')}</span>
  )
}
