import { createFileRoute, Outlet } from '@tanstack/react-router'

import { DmReferenceContext } from '#/components/dm-reference-context'
import { DmReference } from '#/components/dm/dm-reference'
import { SecretCodeGate } from '#/components/secret-code-gate'

/**
 * DM pages name and link records players have not met, where player pages leave them out. They
 * open only on a device that has the table's secret code.
 */
export const Route = createFileRoute('/dm')({
  component: () => (
    <DmReferenceContext value={DmReference}>
      <SecretCodeGate>
        <Outlet />
      </SecretCodeGate>
    </DmReferenceContext>
  ),
})
