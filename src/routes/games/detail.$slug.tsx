import { createFileRoute, notFound } from '@tanstack/react-router'
import { Dices } from 'lucide-react'
import type { ReactNode } from 'react'

import { DeckTable } from '#/components/deck-table'
import { useDmMode } from '#/components/dm-mode'
import { DmFields } from '#/components/dm/dm-fields'
import { EntityContext } from '#/components/entity-context'
import { EntityCorrectionSubmission } from '#/components/entity-correction-submission'
import { EntityDetail } from '#/components/entity-page'
import { EntityReference } from '#/components/entity-reference'
import { GameRules } from '#/components/game-rules'
import { Stack } from '#/components/ui/layout'
import { cards, effects, events, getEntity, refLink } from '#/lib/campaign'
import { SOURCE_REGISTRIES } from '#/lib/campaign-registries'
import { entityContextData } from '#/lib/entity-context-data'
import { gameDeckBack, gameDeckCards } from '#/lib/games'
import { publicEntityPageHead } from '#/lib/public-page-metadata'

export const Route = createFileRoute('/games/detail/$slug')({
  loader: ({ params }) => {
    const entity = getEntity('game', params.slug)
    if (!entity) throw notFound()
    return entity
  },
  head: ({ params }) => publicEntityPageHead('game', params.slug),
  component: GamePage,
})

function GamePage() {
  const entity = Route.useLoaderData()
  const game = entity.data
  const dealers = game.dealers.flatMap((ref) => refLink(ref) ?? [])
  const playedWith = game.playedWith ? refLink(game.playedWith) : undefined
  const dmMode = useDmMode()
  // The DM runs the whole deck; players see the cards they have drawn.
  const deck = gameDeckCards(
    game,
    dmMode ? SOURCE_REGISTRIES : { card: cards, event: events, effect: effects },
  )

  return (
    <EntityDetail
      kind="game"
      title={game.name}
      visual={{ variant: 'icon', content: <Dices aria-hidden className="size-10" /> }}
      headerContent={<p className="text-muted-foreground text-lg">{game.summary}</p>}
      dm={<DmFields kind="game" slug={entity.slug} />}
      correction={<EntityCorrectionSubmission entity={entity} />}
      context={
        <EntityContext key={`${entity.kind}:${entity.slug}`} data={entityContextData(entity)} />
      }
    >
      <Stack gap="lg">
        {dealers.length > 0 || playedWith ? (
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            {dealers.length > 0 ? (
              <Fact label="Dealt by">
                {dealers.map((dealer) => (
                  <EntityReference
                    key={dealer.slug}
                    kind={dealer.kind}
                    slug={dealer.slug}
                    label={dealer.name}
                  />
                ))}
              </Fact>
            ) : null}
            {playedWith ? (
              <Fact label="Played with">
                <EntityReference
                  kind={playedWith.kind}
                  slug={playedWith.slug}
                  label={playedWith.name}
                />
              </Fact>
            ) : null}
          </div>
        ) : null}
        <Fact label="How to play">
          <GameRules rules={game.rules} />
        </Fact>
        {deck.length > 0 ? (
          <DeckTable key={String(dmMode)} cards={deck} back={gameDeckBack(game)} drawing={dmMode} />
        ) : null}
      </Stack>
    </EntityDetail>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Stack gap="xs">
      <p className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
        {label}
      </p>
      <div>{children}</div>
    </Stack>
  )
}
