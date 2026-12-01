import { createFileRoute } from '@tanstack/react-router'

import { EntityCollection } from '#/components/entity-page'
import { useCollectionList } from '#/components/use-collection-list'
import { allEntities, COLLECTION_LABELS } from '#/lib/campaign'
import { resolveItemIcon } from '#/lib/item-icons'
import { publicPageHeadForPath } from '#/lib/public-page-metadata'

export const Route = createFileRoute('/items/')({
  head: () => publicPageHeadForPath('/items'),
  component: ItemsPage,
})

function ItemsPage() {
  const list = useCollectionList('item')
  const icons = new Map(allEntities('item').map((item) => [item.slug, item.data.icon]))

  return (
    <EntityCollection
      label={COLLECTION_LABELS.item}
      {...list}
      iconForItem={(item) => resolveItemIcon(icons.get(item.slug) ?? '')}
    />
  )
}
