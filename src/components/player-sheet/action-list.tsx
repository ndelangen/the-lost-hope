import { Focus, Pin, PinOff } from 'lucide-react'
import { memo, type ReactNode } from 'react'

import { availability, type Availability, type SheetAction } from '#/lib/player-sheet-actions'
import type { Sheet, SheetSpell } from '#/lib/player-sheet-build'
import { bonusNow } from '#/lib/player-sheet-rolls'
import { signed } from '#/lib/stat-block'

import { ActionDetail } from './action-detail'
import { ActionRow } from './action-row'
import { PlayButton } from './controls'
import { RowList } from './layout'
import type { TabProps } from './tab-props'
import { useEvent } from './use-event'

/** The dice of a spell and the level it is cast at: a caster with only Pact Magic slots casts at theirs. */
function spellLine({ atLevel, level }: SheetSpell, sheet: Sheet, free: number | undefined) {
  const pactOnly = level > 0 && free === undefined && !sheet.slots.length
  const lowest = pactOnly ? Math.max(level, sheet.pact?.level ?? 0) : level
  const dice = atLevel[lowest]?.numbers.find(({ roll }) => roll)?.value
  return [
    ...(dice ? [dice] : []),
    ...(free === undefined ? [] : [`${free} free`]),
    `Lvl ${lowest}`,
  ].join(' · ')
}

/** What a row shows at its end: the number to roll with, or what is left. */
function summaryOf(action: SheetAction, can: Availability, sheet: Sheet): ReactNode {
  if (action.kind === 'attack')
    return `${signed(bonusNow(action.attack.bonus, can.can ? can.notes : []))} · ${action.attack.roll}`
  if (action.kind === 'spell')
    return (
      <>
        {action.spell.concentration ? (
          <Focus aria-label="Concentration" className="mr-1 inline size-3.5 align-[-2px]" />
        ) : null}
        {spellLine(action.spell, sheet, can.left?.count)}
      </>
    )
  if (action.kind === 'item') return `×${action.count}`
  if (action.kind === 'feature') return action.ability.numbers?.[0]?.value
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
  const { sheet, state, open, onOpen, act, quiet } = tab
  // The same function for every render, so a row only renders again when it changes itself.
  const pin = useEvent((id: string) => onPin?.(id))
  if (!actions.length)
    return (
      <p className="text-muted-foreground rounded-xl border border-dashed px-3 py-2 text-sm">
        {empty}
      </p>
    )
  return (
    <RowList>
      {actions.map((action) => {
        const id = `${place}:${action.id}`
        return (
          <ActionListRow
            key={action.id}
            action={action}
            id={id}
            where={where}
            sheet={sheet}
            state={state}
            act={act}
            quiet={quiet}
            open={open === id}
            onOpen={onOpen}
            pinned={Boolean(pins?.includes(action.id))}
            onPin={onPin ? pin : undefined}
          />
        )
      })}
    </RowList>
  )
}

/**
 * One row of the list with what opens under it. Opening or closing a row renders that row again
 * and the one it closes, not the whole list.
 */
const ActionListRow = memo(function ActionListRow({
  action,
  id,
  where,
  sheet,
  state,
  act,
  quiet,
  open,
  onOpen,
  pinned,
  onPin,
}: Pick<TabProps, 'sheet' | 'state' | 'act' | 'quiet' | 'onOpen'> & {
  action: SheetAction
  /** What the row is called among everything that can be open. */
  id: string
  where: 'fight' | 'roleplay'
  open: boolean
  pinned: boolean
  onPin?: (id: string) => void
}) {
  const can = availability(action, sheet, state, where)
  return (
    <ActionRow
      name={action.name}
      pinned={pinned}
      icon={action.icon}
      group={action.group}
      summary={summaryOf(action, can, sheet)}
      warned={can.can && can.notes.length > 0}
      dimmed={can.can ? undefined : can.short}
      open={open}
      onToggle={() => onOpen(id)}
    >
      <ActionDetail
        action={action}
        availability={can}
        tab={{ sheet, state, act, quiet }}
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
})
