import { useQuery } from 'convex/react'
import { useEffect, useMemo, useState } from 'react'

import { partyRows } from '#/lib/dm-party'
import { fetchPlayFile, playPackPath, type PlayPack } from '#/lib/play-pack'
import { campaignPickablePcs } from '#/lib/play-pickable'

import { api } from '../../../convex/_generated/api'

const PCS = campaignPickablePcs().filter((pc) => pc.playable)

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

/** The party's live sheets as the DM reads them, or undefined rows until the store answers. */
export function useParty() {
  const sheets = useQuery(api.sheets.all)
  const packs = usePacks()
  const rows = useMemo(() => (sheets ? partyRows(PCS, sheets, packs) : undefined), [sheets, packs])
  return { sheets, packs, rows }
}
