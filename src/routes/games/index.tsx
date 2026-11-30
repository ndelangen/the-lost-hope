import { createFileRoute } from '@tanstack/react-router'
import { Dices } from 'lucide-react'

import { EntityCollection } from '#/components/entity-page'
import { COLLECTION_LABELS } from '#/lib/campaign'
import { entityCollectionItems } from '#/lib/entity-page-data'
import { publicPageHeadForPath } from '#/lib/public-page-metadata'

export const Route = createFileRoute('/games/')({
  head: () => publicPageHeadForPath('/games'),
  component: GamesPage,
})

function GamesPage() {
  return (
    <EntityCollection
      label={COLLECTION_LABELS.game}
      items={entityCollectionItems('game')}
      iconForItem={() => Dices}
    />
  )
}
