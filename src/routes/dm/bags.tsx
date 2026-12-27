import { createFileRoute, Link } from '@tanstack/react-router'
import { z } from 'zod'

import { DmQuickLinks } from '#/components/dm/dm-quick-links'
import { LiveBagsScreen } from '#/components/live-holdings'
import { sortedSessions } from '#/lib/campaign'
import { itemStories } from '#/lib/dm-item-stories'

const Search = z.strictObject({
  /** The items the party has come across, instead of the board. */
  past: z.boolean().optional().catch(undefined),
  /** The log of changes instead of the board. */
  view: z.enum(['log']).optional().catch(undefined),
  /** The period whose changes show: `s16` a session evening, `h16` the time at home after it. */
  period: z.string().optional().catch(undefined),
  /** The PC on show on a phone, and the one the log is narrowed to. */
  owner: z.string().optional().catch(undefined),
  /** Only what the period changed. */
  changed: z.boolean().optional().catch(undefined),
  /** Part of an item's name, to find it in every bag. */
  find: z.string().optional().catch(undefined),
  /** The log narrowed to who made the change. */
  by: z.enum(['dm', 'player']).optional().catch(undefined),
  /** The log narrowed to one item, by its id. */
  item: z.string().optional().catch(undefined),
})

export const Route = createFileRoute('/dm/bags')({
  validateSearch: Search,
  head: () => ({
    meta: [{ title: 'Bags | DM' }],
  }),
  component: BagsRoute,
})

const SESSIONS = sortedSessions().map((session) => ({
  number: session.data.number,
  date: session.data.date,
}))

const STORIES = itemStories()

/**
 * Every PC's bag and purse for the DM: a board to edit them on, the log of what changed them since
 * a session, with each change to take back, and every item the party has come across.
 */
function BagsRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <div className="grid gap-4">
      <DmQuickLinks stackAt="never" />
      <header>
        <h1 className="text-3xl font-bold">Bags</h1>
        <p className="text-muted-foreground text-sm">
          What every character carries, live from their sheets, and what is in the ship’s hold.
          Change anything here. Effects and tokens are on{' '}
          <Link to="/dm/players" className="underline underline-offset-2">
            Players
          </Link>
          .
        </p>
      </header>
      <LiveBagsScreen
        search={search}
        sessions={SESSIONS}
        stories={STORIES}
        onSearch={(patch) =>
          void navigate({
            search: (before) => ({ ...before, ...patch }),
            replace: true,
            resetScroll: false,
          })
        }
      />
    </div>
  )
}
