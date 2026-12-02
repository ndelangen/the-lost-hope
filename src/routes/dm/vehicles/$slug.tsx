import { createFileRoute, notFound } from '@tanstack/react-router'
import type { ReactNode } from 'react'

import { ContentRenderer } from '#/components/content-renderer'
import { DmReferenceContext } from '#/components/dm-reference-context'
import { DmQuickLinks } from '#/components/dm/dm-quick-links'
import { DmReference } from '#/components/dm/dm-reference'
import { EntityReference } from '#/components/entity-reference'
import { ImageViewer } from '#/components/image-viewer'
import { VehicleSheet } from '#/components/vehicle-sheet'
import type { EntityRef } from '#/definitions/kind'
import { VEHICLE_STATUS_LABELS } from '#/definitions/vehicle'
import { refLink, reverseLinks } from '#/lib/campaign'
import { SOURCE_REGISTRIES } from '#/lib/campaign-registries'
import { VehicleIcon } from '#/lib/vehicle-icons'
import { vehicleDecks, vehiclePeople, vehicleSpecs, weaponCount } from '#/lib/vehicle-view'

const vehicles: Readonly<
  Record<string, (typeof SOURCE_REGISTRIES.vehicle)[keyof typeof SOURCE_REGISTRIES.vehicle]>
> = SOURCE_REGISTRIES.vehicle

/** DM pages use the same slug as the vehicle's player page, so the two addresses match. */
export const Route = createFileRoute('/dm/vehicles/$slug')({
  loader: ({ params }) => {
    const key = Object.keys(vehicles).find((candidate) => vehicles[candidate]?.slug === params.slug)
    if (!key) throw notFound()
    return { key }
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData ? vehicles[loaderData.key]?.name : 'Vehicle'} | DM` }],
  }),
  component: DmVehicleRoute,
})

function DmVehicleRoute() {
  const { key } = Route.useLoaderData()
  const vehicle = vehicles[key]!
  const met = refLink({ ref: 'vehicle', key }) !== undefined
  const events = met
    ? reverseLinks('vehicle', vehicle.slug).filter((link) => link.entity.kind === 'event')
    : []
  const specs = vehicleSpecs(vehicle)
  if (vehicle.status) specs.push({ label: 'Status', value: VEHICLE_STATUS_LABELS[vehicle.status] })

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_12rem]">
      <DmReferenceContext value={DmReference}>
        <article className="border-border bg-card grid min-w-0 content-start gap-5 rounded-xl border p-6">
          <header className="flex items-start gap-4">
            {vehicle.avatar ? (
              <div className="size-32 shrink-0 overflow-hidden rounded-2xl">
                <ImageViewer
                  src={vehicle.avatar}
                  alt={vehicle.name}
                  title={vehicle.name}
                  eyebrow="Vehicle"
                  accessibleLabel={`image of ${vehicle.name}`}
                />
              </div>
            ) : (
              <div className="bg-muted grid size-14 shrink-0 place-items-center rounded-2xl">
                <VehicleIcon icon={vehicle.icon} className="size-8" />
              </div>
            )}
            <div className="grid min-w-0 flex-1 gap-1">
              <p className="text-muted-foreground text-xs font-semibold uppercase">
                Vehicle · DM view{met ? '' : ' · players have not met it yet'}
              </p>
              <h1 className="text-2xl font-bold">{vehicle.name}</h1>
            </div>
          </header>

          <VehicleSheet
            specs={specs}
            people={vehiclePeople(vehicle).map(({ label, ref }) => ({
              label,
              who: <RecordLink reference={ref} />,
            }))}
            armament={vehicle.armament.map((weapon, index) => ({
              key: String(index),
              label: weaponCount(weapon),
              where: weapon.deck ? <RecordLink reference={weapon.deck} /> : weapon.mount,
            }))}
            decks={vehicleDecks(key, vehicle.name, SOURCE_REGISTRIES.location).map((deck) => (
              <RecordLink
                key={deck.key}
                reference={{ ref: 'location', key: deck.key }}
                label={deck.name}
              />
            ))}
          />
          {vehicle.notes ? <ContentRenderer content={vehicle.notes} /> : null}
          {vehicle.hull ? (
            <Section title="Hull sectors, bow to stern">
              <p className="text-sm">
                Port: {vehicle.hull.port.map((sector) => sector.name).join(' · ')}
              </p>
              <p className="text-sm">
                Starboard: {vehicle.hull.starboard.map((sector) => sector.name).join(' · ')}
              </p>
            </Section>
          ) : null}
          {vehicle.background ? (
            <Section title="Background">
              <ContentRenderer content={vehicle.background} />
            </Section>
          ) : null}
          <Section title="In played events">
            {events.length > 0 ? (
              <ul className="grid gap-1 text-sm">
                {events.map(({ entity }) => (
                  <li key={entity.slug}>
                    <EntityReference kind={entity.kind} slug={entity.slug} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground text-sm">Not in a played event yet.</p>
            )}
          </Section>
        </article>
      </DmReferenceContext>
      <aside className="min-w-0">
        <DmQuickLinks />
      </aside>
    </div>
  )
}

/** A record linked to its player page when players have met it, or marked hidden when not. */
function RecordLink({ reference, label }: { reference: EntityRef; label?: string }) {
  const link = refLink(reference)
  return link ? (
    <EntityReference kind={link.kind} slug={link.slug} label={label ?? link.name} />
  ) : (
    <DmReference reference={reference} />
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid content-start gap-2">
      <h2 className="text-muted-foreground text-xs font-semibold uppercase">{title}</h2>
      {children}
    </section>
  )
}
