import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { DmQuickLinks } from '#/components/dm/dm-quick-links'
import { LivePlayersScreen } from '#/components/live-holdings'

const Search = z.strictObject({
  /** The PC whose panel is open under their row. */
  pc: z.string().optional().catch(undefined),
  /** Which panel: their effects, or a purchase with DM tokens. */
  panel: z.enum(['effects', 'buy']).optional().catch(undefined),
})

export const Route = createFileRoute('/dm/players')({
  validateSearch: Search,
  head: () => ({
    meta: [{ title: 'Players | DM' }],
  }),
  component: PlayersRoute,
})

/**
 * The party's live sheets for the DM: what state every PC is in, and the story the DM adds
 * (effects, inspiration, exhaustion, tokens). The players keep their own hit points, rests and
 * spent slots; their bags are on /dm/bags.
 */
function PlayersRoute() {
  const { pc, panel } = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <div className="grid gap-4">
      <DmQuickLinks stackAt="never" />
      <header>
        <h1 className="text-3xl font-bold">Players</h1>
        <p className="text-muted-foreground text-sm">
          Live from their sheets. Hit points, rests and what they spend are the players’ own.
        </p>
      </header>
      <LivePlayersScreen
        open={pc ? { pc, panel: panel ?? 'effects' } : undefined}
        onOpen={(open) => void navigate({ search: open ?? {}, replace: true, resetScroll: false })}
      />
    </div>
  )
}
