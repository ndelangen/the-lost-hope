import { useMutation } from 'convex/react'
import { useEffect, useMemo } from 'react'

import type { DmPcView } from '#/lib/dm-party'
import type { Condition } from '#/lib/rules'

import { api } from '../../../convex/_generated/api'
import { LiveStoreProvider } from './live-store-provider'
import { useParty } from './use-party'

/** The party's live sheets as the encounter tracker uses them, with what the DM may change. */
export type FightSheets = {
  /** Each PC with a stored sheet, by key. */
  views: Readonly<Record<string, DmPcView>>
  /** Put a condition on a PC's sheet, from the DM, where the player sees it. */
  addCondition: (pc: string, condition: Condition) => void
  /** End an effect on a PC's sheet. */
  endEffect: (pc: string, id: string) => void
}

type Props = {
  /** Called with the sheets whenever any of them changes. */
  onChange: (sheets: FightSheets) => void
}

/** Follows the party's live sheets for the encounter tracker; it shows nothing itself. */
export function FightSheetsFeed(props: Props) {
  return (
    <LiveStoreProvider>
      <Feed {...props} />
    </LiveStoreProvider>
  )
}

function Feed({ onChange }: Props) {
  const { rows } = useParty()
  const addEffect = useMutation(api.sheets.addEffect)
  const removeEffect = useMutation(api.sheets.removeEffect)
  const sheets = useMemo<FightSheets | undefined>(
    () =>
      rows && {
        views: Object.fromEntries(
          rows.flatMap((row) => (row.status === 'ready' ? [[row.pc, row.view]] : [])),
        ),
        addCondition: (pc, condition) =>
          void addEffect({
            pc,
            effect: {
              about: { ref: 'rule', key: condition },
              source: 'dm',
              hiddenFromPlayer: false,
            },
          }),
        endEffect: (pc, id) => void removeEffect({ pc, id }),
      },
    [rows, addEffect, removeEffect],
  )
  useEffect(() => {
    if (sheets) onChange(sheets)
  }, [sheets, onChange])
  return null
}
