import { createFileRoute } from '@tanstack/react-router'

import { StillAliveSheet } from '#/components/handout/still-alive-sheet'
import { HANDOUTS } from '#/lib/handouts'

const SHEET = HANDOUTS.still_alive

export const Route = createFileRoute('/letters/still-alive')({
  head: () => ({
    meta: [
      { title: `${SHEET.name} | The Lost Hope` },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: StillAlivePage,
})

/** The bard's song sheet for “Still Alive”, which the players puzzle over. */
function StillAlivePage() {
  return (
    <div className="mx-auto max-w-4xl py-6">
      <StillAliveSheet />
    </div>
  )
}
