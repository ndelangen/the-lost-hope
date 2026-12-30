import { useMemo } from 'react'

import { useStoreMutation, useStoreQuery } from '#/components/live-store/live-store-provider'
import { vehicleOf } from '#/lib/bag-owners'
import type { CatalogueEntry } from '#/lib/player-sheet-catalogue'
import { bagState, changeOf } from '#/lib/player-sheet-store'

import { api } from '../../../convex/_generated/api'
import { applyHoldChange, takeOut } from '../../../convex/model'
import { HoldSections } from './bag-tab'
import type { Friend, GiveTo, TabProps } from './tab-props'

/**
 * One of the party's ships' holds, live: everyone at the table sees and changes the same one. A
 * change shows at once and is sent along.
 */
export function ShipHold({
  ship,
  open,
  onOpen,
  onClose,
  catalogue,
  takers,
  track,
  wait,
  onSaid,
}: {
  ship: Friend
  catalogue: readonly CatalogueEntry[] | undefined
  /** Who can take things out: this character first. */
  takers: readonly Friend[]
  onClose: () => void
  /** Counts a write as not saved until it lands, and says so when it is refused. */
  track: (write: Promise<unknown>) => void
  /** Counts a write as not saved until it lands; a refusal is the caller's to tell. */
  wait: (write: Promise<unknown>) => Promise<unknown>
  /** Says what changed, with what takes it back when it can be. */
  onSaid: (message: string, undo?: () => void) => void
} & Pick<TabProps, 'open' | 'onOpen'>) {
  const vehicle = vehicleOf(ship.key)
  const inventory = useStoreQuery(api.holds.get, { vehicle })
  const send = useStoreMutation(api.holds.change, (local, args) => {
    const current = local.getQuery(api.holds.get, { vehicle: args.vehicle, code: args.code })
    if (!current) return
    try {
      const next = args.changes.reduce(applyHoldChange, current)
      local.setQuery(api.holds.get, { vehicle: args.vehicle, code: args.code }, next)
    } catch {
      // The store will refuse it too.
    }
  })
  const sendTake = useStoreMutation(api.holds.take, (local, args) => {
    const current = local.getQuery(api.holds.get, { vehicle: args.vehicle, code: args.code })
    if (!current) return
    try {
      const { rest } = takeOut(current, args.id, args.count)
      local.setQuery(api.holds.get, { vehicle: args.vehicle, code: args.code }, rest)
    } catch {
      // The store will refuse it too.
    }
  })
  const state = useMemo(() => inventory && bagState(inventory), [inventory])
  if (!state) return null

  const apply = (change: ReturnType<typeof changeOf>) => {
    if (change) track(send({ vehicle, changes: [change] }))
  }
  const act: TabProps['act'] = (change, how) => {
    const next = change(state)
    const forward = changeOf(state, next.state)
    if (!forward && !next.said) return
    if (!how?.keepOpen) onClose()
    apply(forward)
    onSaid(next.said, forward ? () => apply(changeOf(next.state, state)) : undefined)
  }
  const take: GiveTo = (to, entry, name, count, unique) => {
    const what = `${count > 1 ? `${count} ` : ''}${name}`
    const you = to.key === takers[0]?.key
    onClose()
    wait(sendTake({ vehicle, pc: to.key, id: entry.id, count, unique }))
      .then(() => onSaid(you ? `You took ${what} from the hold.` : `Gave ${what} to ${to.name}.`))
      .catch((error: unknown) =>
        onSaid(
          /already have/.test(String(error))
            ? `${you ? 'You already have' : `${to.name} already has`} ${name}.`
            : `${name} couldn’t be taken. Try again.`,
        ),
      )
  }
  return (
    <HoldSections
      ship={ship}
      tab={{ state, open, onOpen, act, quiet: (change) => apply(changeOf(state, change(state))) }}
      catalogue={catalogue}
      takers={takers}
      onTake={take}
    />
  )
}
