import { createFileRoute } from '@tanstack/react-router'

import { EntityCollection } from '#/components/entity-page'
import { useCollectionList } from '#/components/use-collection-list'
import { allEntities, COLLECTION_LABELS } from '#/lib/campaign'
import { resolveEffectIcon } from '#/lib/effect-icons'
import { publicPageHeadForPath } from '#/lib/public-page-metadata'

export const Route = createFileRoute('/effects/')({
  head: () => publicPageHeadForPath('/effects'),
  component: EffectsPage,
})

function EffectsPage() {
  const list = useCollectionList('effect')
  const icons = new Map(allEntities('effect').map((effect) => [effect.slug, effect.data.icon]))

  return (
    <EntityCollection
      label={COLLECTION_LABELS.effect}
      {...list}
      iconForItem={(item) => resolveEffectIcon(icons.get(item.slug) ?? '')}
    />
  )
}
