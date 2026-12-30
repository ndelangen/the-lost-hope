import { useEffect, useMemo, useState } from 'react'

import { partyRows } from '#/lib/dm-party'
import { fetchPlayPack, type PlayPack } from '#/lib/play-pack'
import { campaignPickablePcs } from '#/lib/play-pickable'

import { api } from '../../../convex/_generated/api'
import { useStoreQuery } from './live-store-provider'

const PCS = campaignPickablePcs()

/** Every playable PC's pack, by key: undefined while it is fetched, null when it can't be read. */
function usePacks() {
  const [packs, setPacks] = useState<Record<string, PlayPack | null>>({})
  useEffect(() => {
    let current = true
    for (const { key } of PCS) {
      fetchPlayPack(key)
        .catch(() => null)
        .then((pack) => current && setPacks((loaded) => ({ ...loaded, [key]: pack })))
    }
    return () => {
      current = false
    }
  }, [])
  return packs
}

/** The party's live sheets as the DM reads them, or undefined rows until the store answers. */
export function useParty() {
  const sheets = useStoreQuery(api.sheets.all, {})
  const packs = usePacks()
  const rows = useMemo(() => (sheets ? partyRows(PCS, sheets, packs) : undefined), [sheets, packs])
  return { sheets, packs, rows }
}
