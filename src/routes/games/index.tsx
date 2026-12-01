import { createFileRoute } from '@tanstack/react-router'
import { Dices } from 'lucide-react'

import { EntityCollection } from '#/components/entity-page'
import { useCollectionList } from '#/components/use-collection-list'
import { COLLECTION_LABELS } from '#/lib/campaign'
import { publicPageHeadForPath } from '#/lib/public-page-metadata'

export const Route = createFileRoute('/games/')({
  head: () => publicPageHeadForPath('/games'),
  component: GamesPage,
})

function GamesPage() {
  const list = useCollectionList('game')
  return <EntityCollection label={COLLECTION_LABELS.game} {...list} iconForItem={() => Dices} />
}
