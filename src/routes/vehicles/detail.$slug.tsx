import { createFileRoute, notFound } from '@tanstack/react-router'

import { ContentRenderer } from '#/components/content-renderer'
import { DmFields } from '#/components/dm/dm-fields'
import { EntityContext } from '#/components/entity-context'
import { EntityCorrectionSubmission } from '#/components/entity-correction-submission'
import { EntityDetail } from '#/components/entity-page'
import { EntityReference } from '#/components/entity-reference'
import { ImageViewer } from '#/components/image-viewer'
import { VehicleSheet } from '#/components/vehicle-sheet'
import type { EntityRef } from '#/definitions/kind'
import { entityRefForSlug, getEntity, locations, refLink } from '#/lib/campaign'
import { entityContextData } from '#/lib/entity-context-data'
import { publicEntityPageHead } from '#/lib/public-page-metadata'
import { VehicleIcon } from '#/lib/vehicle-icons'
import { vehicleDecks, vehiclePeople, vehicleSpecs, weaponCount } from '#/lib/vehicle-view'

export const Route = createFileRoute('/vehicles/detail/$slug')({
  loader: ({ params }) => {
    const entity = getEntity('vehicle', params.slug)
    if (!entity) throw notFound()
    return entity
  },
  head: ({ params }) => publicEntityPageHead('vehicle', params.slug),
  component: VehiclePage,
})

function VehiclePage() {
  const entity = Route.useLoaderData()
  const vehicle = entity.data

  return (
    <EntityDetail
      kind="vehicle"
      title={vehicle.name}
      visual={
        vehicle.avatar
          ? {
              variant: 'avatar',
              content: (
                <ImageViewer
                  src={vehicle.avatar}
                  alt={vehicle.name}
                  title={vehicle.name}
                  eyebrow="Vehicle"
                  accessibleLabel={`image of ${vehicle.name}`}
                />
              ),
            }
          : { variant: 'icon', content: <VehicleIcon icon={vehicle.icon} className="size-10" /> }
      }
      dm={<DmFields kind="vehicle" slug={entity.slug} />}
      correction={<EntityCorrectionSubmission entity={entity} />}
      context={
        <EntityContext key={`${entity.kind}:${entity.slug}`} data={entityContextData(entity)} />
      }
    >
      <VehicleSheet
        specs={vehicleSpecs(vehicle)}
        people={vehiclePeople(vehicle).map(({ label, ref }) => ({
          label,
          who: <RecordLink reference={ref} />,
        }))}
        armament={vehicle.armament.map((weapon, index) => ({
          key: String(index),
          label: weaponCount(weapon),
          where: weapon.deck ? <RecordLink reference={weapon.deck} /> : weapon.mount,
        }))}
        decks={vehicleDecks(
          entityRefForSlug('vehicle', entity.slug)?.key ?? '',
          vehicle.name,
          locations,
        ).map((deck) => (
          <RecordLink
            key={deck.key}
            reference={{ ref: 'location', key: deck.key }}
            label={deck.name}
          />
        ))}
      />
      {vehicle.notes ? <ContentRenderer content={vehicle.notes} /> : null}
    </EntityDetail>
  )
}

function RecordLink({ reference, label }: { reference: EntityRef; label?: string }) {
  const link = refLink(reference)
  return link ? (
    <EntityReference kind={link.kind} slug={link.slug} label={label ?? link.name} />
  ) : (
    <span className="text-muted-foreground">Unknown</span>
  )
}
