import { createFileRoute, notFound } from '@tanstack/react-router'
import { Dices } from 'lucide-react'
import type { ReactNode } from 'react'

import { ContentRenderer } from '#/components/content-renderer'
import { DeckTable } from '#/components/deck-table'
import { DmReferenceContext } from '#/components/dm-reference-context'
import { DmQuickLinks } from '#/components/dm/dm-quick-links'
import { DmReference } from '#/components/dm/dm-reference'
import { EntityReference } from '#/components/entity-reference'
import { GameRules } from '#/components/game-rules'
import type { EntityRef } from '#/definitions/kind'
import { refLink, reverseLinks } from '#/lib/campaign'
import { SOURCE_REGISTRIES } from '#/lib/campaign-registries'
import { gameDeckBack, gameDeckCards, houseEdgeText } from '#/lib/games'

const games: Readonly<
  Record<string, (typeof SOURCE_REGISTRIES.game)[keyof typeof SOURCE_REGISTRIES.game]>
> = SOURCE_REGISTRIES.game

/** DM pages use the same slug as the game's player page, so the two addresses match. */
export const Route = createFileRoute('/dm/games/$slug')({
  loader: ({ params }) => {
    const key = Object.keys(games).find((candidate) => games[candidate]?.slug === params.slug)
    if (!key) throw notFound()
    return { key }
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData ? games[loaderData.key]?.name : 'Game'} | DM` }],
  }),
  component: DmGameRoute,
})

function DmGameRoute() {
  const { key } = Route.useLoaderData()
  const game = games[key]!
  const met = refLink({ ref: 'game', key }) !== undefined
  const deck = gameDeckCards(game, SOURCE_REGISTRIES)
  const events = met
    ? reverseLinks('game', game.slug).filter((link) => link.entity.kind === 'event')
    : []

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_12rem]">
      <DmReferenceContext value={DmReference}>
        <article className="border-border bg-card grid min-w-0 content-start gap-5 rounded-xl border p-6">
          <header className="flex items-start gap-4">
            <div className="bg-muted grid size-14 shrink-0 place-items-center rounded-2xl">
              <Dices aria-hidden className="size-8" />
            </div>
            <div className="grid min-w-0 flex-1 gap-1">
              <p className="text-muted-foreground text-xs font-semibold uppercase">
                Betting game · DM view{met ? '' : ' · players have not played it yet'}
              </p>
              <h1 className="text-2xl font-bold">{game.name}</h1>
              <p className="text-muted-foreground">{game.summary}</p>
            </div>
          </header>

          <dl className="flex flex-wrap gap-x-8 gap-y-3">
            <Fact label="Dealt by">
              {game.dealers.map((dealer) => (
                <DmReference key={dealer.key} reference={dealer} />
              ))}
            </Fact>
            {game.playedWith ? (
              <Fact label="Played with">
                <RecordLink reference={game.playedWith} />
              </Fact>
            ) : null}
            {game.houseEdge === undefined ? null : (
              <Fact label="House edge">{houseEdgeText(game.houseEdge)}</Fact>
            )}
          </dl>

          <Section title="How to play">
            <GameRules rules={game.rules} />
          </Section>
          {game.dealing ? (
            <Section title="Running the table">
              <ContentRenderer content={game.dealing} />
            </Section>
          ) : null}
          {game.background ? (
            <Section title="Background">
              <ContentRenderer content={game.background} />
            </Section>
          ) : null}
          {deck.length > 0 ? <DeckTable cards={deck} back={gameDeckBack(game)} drawing /> : null}
          <Section title="In played events">
            {events.length > 0 ? (
              <ul className="grid gap-1 text-sm">
                {events.map(({ entity }) => (
                  <li key={entity.slug}>
                    <EntityReference kind={entity.kind} slug={entity.slug} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground text-sm">Not played yet.</p>
            )}
          </Section>
        </article>
      </DmReferenceContext>
      <aside className="min-w-0">
        <DmQuickLinks />
      </aside>
    </div>
  )
}

/** A record linked to its player page when players have met it, or marked hidden when not. */
function RecordLink({ reference }: { reference: EntityRef }) {
  const link = refLink(reference)
  return link ? (
    <EntityReference kind={link.kind} slug={link.slug} label={link.name} />
  ) : (
    <DmReference reference={reference} />
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1">
      <dt className="text-muted-foreground text-xs font-semibold uppercase">{label}</dt>
      <dd className="flex flex-wrap gap-2 text-sm">{children}</dd>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid content-start gap-2">
      <h2 className="text-muted-foreground text-xs font-semibold uppercase">{title}</h2>
      {children}
    </section>
  )
}
