import { createFileRoute, Outlet } from '@tanstack/react-router'
import { useEffect } from 'react'

import { DmReferenceContext } from '#/components/dm-reference-context'
import { DmReference } from '#/components/dm/dm-reference'
import { useDeviceStore } from '#/components/player-sheet/use-device-store'
import { SecretCodeGate } from '#/components/secret-code-gate'

/**
 * DM pages name and link records players have not met, where player pages leave them out. They
 * open only on a device that has the table's secret code, and a device that has opened them shows
 * the DM button in its header from then on.
 */
export const Route = createFileRoute('/dm')({
  component: () => (
    <DmReferenceContext value={DmReference}>
      <SecretCodeGate>
        <DmDevice />
        <Outlet />
      </SecretCodeGate>
    </DmReferenceContext>
  ),
})

/** Remembers that the DM pages were opened on this device. */
function DmDevice() {
  const [device, update] = useDeviceStore()
  const known = device?.dm
  useEffect(() => {
    if (known === false) update((current) => ({ ...current, dm: true }))
  }, [known, update])
  return null
}
