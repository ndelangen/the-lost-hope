import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { DmQuickLinks } from '#/components/dm/dm-quick-links'
import { LiveBagsScreen } from '#/components/live-holdings'
import { sortedSessions } from '#/lib/campaign'
import { itemStories } from '#/lib/dm-item-stories'

const Search = z.strictObject({
  /** What changed, or the items of the past, instead of the bags as they are now. */
  place: z.enum(['changes', 'past']).optional().catch(undefined),
  /** The period whose changes show: `s16` a session evening, `h16` the time at home after it. */
  period: z.string().optional().catch(undefined),
  /** The bag the changes are narrowed to. */
  owner: z.string().optional().catch(undefined),
  /** Part of an item's name, to find it in every bag or among the past items. */
  find: z.string().optional().catch(undefined),
  /** The changes list the DM's own changes too. */
  dm: z.literal(true).optional().catch(undefined),
  /** The changes narrowed to one item, by its id. */
  item: z.string().optional().catch(undefined),
  /** The bags that show on Now, by owner with commas between; all of them without it. */
  show: z.string().optional().catch(undefined),
  /** The slots by kind in each bag, or the whole party's by kind, instead of by container. */
  by: z.enum(['kind', 'party']).optional().catch(undefined),
  /** The entry whose card is open on Now: its bag's owner, a bar, and the entry's id. */
  pick: z.string().optional().catch(undefined),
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
 * The bags for the DM, in three places: what every character and the ship's hold holds now, to
 * edit; what changed since a session, each change to take back; and the items of the past.
 */
function BagsRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <div className="grid gap-3">
      <DmQuickLinks stackAt="never" />
      <h1 className="text-2xl font-bold">Bags</h1>
      <LiveBagsScreen
        search={search}
        sessions={SESSIONS}
        stories={STORIES}
        onSearch={(patch, push) =>
          void navigate({
            search: (before) => ({ ...before, ...patch }),
            // Typing and filtering leave no steps; a move to another place is one Back undoes.
            replace: push !== 'push',
            resetScroll: false,
          })
        }
      />
    </div>
  )
}
