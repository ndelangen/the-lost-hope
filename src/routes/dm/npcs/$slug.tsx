import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { Dices } from 'lucide-react'
import { lazy, Suspense } from 'react'

import { ContentRenderer } from '#/components/content-renderer'
import { AbilityQuickList } from '#/components/dm/ability-quick-list'
import { DmFaces } from '#/components/dm/dm-faces'
import { DmQuickLinks } from '#/components/dm/dm-quick-links'
import { DmReference } from '#/components/dm/dm-reference'
import { StatBlockSheet } from '#/components/dm/stat-block-sheet'
import { EntityReference } from '#/components/entity-reference'
import { ShowToPlayersButton } from '#/components/player-screen/show-to-players-button'
import { PortraitGallery } from '#/components/portrait-gallery'
import { abilityIndex } from '#/lib/ability-index'
import { refLink } from '#/lib/campaign'
import { SOURCE_REGISTRIES } from '#/lib/campaign-registries'
import { creatures, resolveSourceRef, resolveStatBlock } from '#/lib/dm-campaign'
import { playableStats } from '#/lib/dm-encounter'
import { gamesDealtBy } from '#/lib/games'
import { resolvePlayerScreenImage } from '#/lib/player-screen'

const npcs: Readonly<
  Record<string, (typeof SOURCE_REGISTRIES.npc)[keyof typeof SOURCE_REGISTRIES.npc]>
> = SOURCE_REGISTRIES.npc

/** The portrait job only exists in local dev; the static build drops this import. */
const PortraitStatus = import.meta.env.DEV
  ? lazy(() =>
      import('#/components/dm/npc-portrait-status').then((module) => ({
        default: module.NpcPortraitStatus,
      })),
    )
  : undefined

/** DM pages use the same slug as the NPC's player page, so the two addresses match. */
export const Route = createFileRoute('/dm/npcs/$slug')({
  loader: ({ params }) => {
    const key = Object.keys(npcs).find((candidate) => npcs[candidate]?.slug === params.slug)
    if (!key) throw notFound()
    return { key }
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData ? npcs[loaderData.key]?.name : 'NPC'} | DM` }],
  }),
  component: DmNpcRoute,
})

function DmNpcRoute() {
  const { key } = Route.useLoaderData()
  const npc = npcs[key]!
  const location = npc.location ? resolveSourceRef(npc.location) : undefined
  const stats = resolveStatBlock(npc.stats)
  const shared = 'ref' in npc.stats ? creatures[npc.stats.key] : undefined
  const games = gamesDealtBy({ ref: 'npc', key }).flatMap((ref) => resolveSourceRef(ref) ?? [])

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_12rem]">
      <article className="border-border bg-card grid min-w-0 content-start gap-5 rounded-xl border p-6">
        <header className="flex items-start gap-4">
          <DmFaces people={[{ ref: 'npc', key }]} size="md" />
          <div className="grid min-w-0 flex-1 gap-1">
            <p className="text-muted-foreground text-xs font-semibold uppercase">NPC · DM view</p>
            <h1 className="text-2xl font-bold">{npc.name}</h1>
            <p className="text-muted-foreground text-sm">
              {[npc.species, npc.languages?.join(', ')].filter(Boolean).join(' · ')}
              {npc.location && location ? (
                <>
                  {' · '}
                  {refLink(npc.location) ? (
                    <EntityReference kind="location" slug={location.slug} />
                  ) : (
                    <DmReference reference={npc.location} />
                  )}
                </>
              ) : null}
            </p>
          </div>
          {import.meta.env.DEV &&
          resolvePlayerScreenImage({ image: 'avatar', ref: { ref: 'npc', key } }) ? (
            <ShowToPlayersButton
              selection={{ image: 'avatar', ref: { ref: 'npc', key } }}
              tone="card"
            />
          ) : null}
        </header>

        {stats ? (
          <Section title="Abilities and spells · jump to one">
            <AbilityQuickList groups={abilityIndex(stats)} />
          </Section>
        ) : null}

        {PortraitStatus ? (
          <Suspense fallback={null}>
            <PortraitStatus npcKey={key} />
          </Suspense>
        ) : null}

        {npc.previousPortraits ? (
          <PortraitGallery
            owner={{ ref: 'npc', key }}
            kind="previous"
            subject={npc.name}
            portraits={npc.previousPortraits}
          />
        ) : null}

        <Section title="What players can learn">
          {npc.notes ? <ContentRenderer content={npc.notes} /> : <Empty />}
        </Section>
        <Section title="Motivations">
          {npc.motivations ? <ContentRenderer content={npc.motivations} /> : <Empty />}
        </Section>
        <Section title="Background">
          {npc.background ? <ContentRenderer content={npc.background} /> : <Empty />}
        </Section>
        {games.length > 0 ? (
          <Section title="Games dealt">
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {games.map((game) => (
                <li key={game.slug}>
                  <Link
                    to="/dm/games/$slug"
                    params={{ slug: game.slug }}
                    className="text-primary inline-flex items-center gap-1.5 font-medium underline-offset-4 hover:underline"
                  >
                    <Dices aria-hidden className="size-3.5" />
                    {game.name}
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
        {stats ? (
          <Section title={shared ? `Stat block · shared ${shared.name}` : 'Stat block'}>
            <StatBlockSheet stats={stats} block={playableStats(stats)} />
          </Section>
        ) : null}
      </article>
      <aside className="min-w-0">
        <DmQuickLinks />
      </aside>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-2">
      <h2 className="text-muted-foreground text-xs font-semibold uppercase">{title}</h2>
      {children}
    </section>
  )
}

function Empty() {
  return <p className="text-muted-foreground text-sm">Nothing recorded.</p>
}
