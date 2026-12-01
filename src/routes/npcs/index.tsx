import { createFileRoute } from '@tanstack/react-router'

import { EntityCollection } from '#/components/entity-page'
import { useCollectionList } from '#/components/use-collection-list'
import { COLLECTION_LABELS } from '#/lib/campaign'
import { publicPageHeadForPath } from '#/lib/public-page-metadata'

export const Route = createFileRoute('/npcs/')({
  head: () => publicPageHeadForPath('/npcs'),
  component: NpcsPage,
})

function NpcsPage() {
  const list = useCollectionList('npc')
  return <EntityCollection label={COLLECTION_LABELS.npc} {...list} />
}
