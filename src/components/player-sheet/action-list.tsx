import { Focus, Pin, PinOff } from 'lucide-react'
import type { ReactNode } from 'react'

import { availability, type Availability, type SheetAction } from '#/lib/player-sheet-actions'
import { bonusNow } from '#/lib/player-sheet-rolls'
import { signed } from '#/lib/stat-block'

import { ActionDetail } from './action-detail'
import { ActionRow } from './action-row'
import { PlayButton } from './controls'
import { RowList } from './layout'
import type { TabProps } from './tab-props'

/** What a row shows at its end: the number to roll with, or what is left. */
function summaryOf(action: SheetAction, can: Availability): ReactNode {
  if (action.kind === 'attack')
    return `${signed(bonusNow(action.attack.bonus, can.can ? can.notes : []))} · ${action.attack.roll}`
  if (action.kind === 'spell')
    return (
      <>
        {action.spell.concentration ? (
          <Focus aria-label="Concentration" className="mr-1 inline size-3.5 align-[-2px]" />
        ) : null}
        {can.left ? `${can.left.count} free · ` : ''}Lvl {action.spell.level}
      </>
    )
  if (action.kind === 'item') return `×${action.count}`
  return can.left ? `${can.left.count} of ${can.left.max}` : undefined
}

/**
 * A list of things you can do, as compact rows that open in place. What can't be done right now
 * is dimmed, with the reason in a word on the row and in full under it.
 */
export function ActionList({
  actions,
  place,
  where,
  tab,
  empty,
  pins,
  onPin,
}: {
  actions: readonly SheetAction[]
  /** Names the list among the others on screen, so only one row is open at a time. */
  place: string
  /** In a fight a ritual is no way to cast; outside one it is. */
  where: 'fight' | 'roleplay'
  tab: TabProps
  /** What to say when the list has nothing in it. */
  empty: string
  /** The ids of what is pinned, and pinning by hand, where the list can be pinned. */
  pins?: readonly string[]
  onPin?: (id: string) => void
}) {
  const { sheet, state, open, onOpen } = tab
  if (!actions.length)
    return (
      <p className="text-muted-foreground rounded-xl border border-dashed px-3 py-2 text-sm">
        {empty}
      </p>
    )
  return (
    <RowList>
      {actions.map((action) => {
        const can = availability(action, sheet, state, where)
        const id = `${place}:${action.id}`
        const pinned = Boolean(pins?.includes(action.id))
        return (
          <ActionRow
            key={action.id}
            name={action.name}
            pinned={pinned}
            icon={action.icon}
            group={action.group}
            summary={summaryOf(action, can)}
            warned={can.can && can.notes.length > 0}
            dimmed={can.can ? undefined : can.short}
            open={open === id}
            onToggle={() => onOpen(id)}
          >
            <ActionDetail
              action={action}
              availability={can}
              tab={tab}
              footer={
                onPin ? (
                  <div className="flex justify-end">
                    <PlayButton size="sm" variant="plain" onClick={() => onPin(action.id)}>
                      {pinned ? <PinOff aria-hidden /> : <Pin aria-hidden />}
                      {pinned ? 'Unpin' : 'Pin to the top'}
                    </PlayButton>
                  </div>
                ) : null
              }
            />
          </ActionRow>
        )
      })}
    </RowList>
  )
}
