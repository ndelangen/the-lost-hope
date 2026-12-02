import { createFileRoute } from '@tanstack/react-router'

import { EntityCollection } from '#/components/entity-page'
import { useCollectionList } from '#/components/use-collection-list'
import { allEntities, COLLECTION_LABELS } from '#/lib/campaign'
import { publicPageHeadForPath } from '#/lib/public-page-metadata'
import { resolveVehicleIcon } from '#/lib/vehicle-icons'

export const Route = createFileRoute('/vehicles/')({
  head: () => publicPageHeadForPath('/vehicles'),
  component: VehiclesPage,
})

function VehiclesPage() {
  const list = useCollectionList('vehicle')
  const icons = new Map(allEntities('vehicle').map((vehicle) => [vehicle.slug, vehicle.data.icon]))

  return (
    <EntityCollection
      label={COLLECTION_LABELS.vehicle}
      {...list}
      iconForItem={(item) => resolveVehicleIcon(icons.get(item.slug) ?? '')}
    />
  )
}
