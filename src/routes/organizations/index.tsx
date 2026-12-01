import { createFileRoute } from '@tanstack/react-router'

import { EntityCollection } from '#/components/entity-page'
import { useCollectionList } from '#/components/use-collection-list'
import { allEntities, COLLECTION_LABELS } from '#/lib/campaign'
import { resolveOrganizationIcon } from '#/lib/organization-icons'
import { publicPageHeadForPath } from '#/lib/public-page-metadata'

export const Route = createFileRoute('/organizations/')({
  head: () => publicPageHeadForPath('/organizations'),
  component: OrganizationsPage,
})

function OrganizationsPage() {
  const list = useCollectionList('organization')
  const icons = new Map(
    allEntities('organization').map((organization) => [organization.slug, organization.data.icon]),
  )

  return (
    <EntityCollection
      label={COLLECTION_LABELS.organization}
      {...list}
      iconForItem={(item) => resolveOrganizationIcon(icons.get(item.slug))}
    />
  )
}
