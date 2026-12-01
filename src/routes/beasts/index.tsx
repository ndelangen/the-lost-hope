import { createFileRoute } from '@tanstack/react-router'

import { EntityCollection } from '#/components/entity-page'
import { useCollectionList } from '#/components/use-collection-list'
import { COLLECTION_LABELS } from '#/lib/campaign'
import { publicPageHeadForPath } from '#/lib/public-page-metadata'

export const Route = createFileRoute('/beasts/')({
  head: () => publicPageHeadForPath('/beasts'),
  component: BeastsPage,
})

function BeastsPage() {
  const list = useCollectionList('beast')
  return <EntityCollection label={COLLECTION_LABELS.beast} {...list} />
}
