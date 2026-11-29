import { createFileRoute, notFound } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'

import { ContentRenderer } from '#/components/content-renderer'
import { DmFields } from '#/components/dm/dm-fields'
import { NewPlaceOnMap } from '#/components/dm/new-place-on-map'
import { ShopPanel } from '#/components/dm/shop/shop-panel'
import { EntityContext } from '#/components/entity-context'
import { EntityCorrectionSubmission } from '#/components/entity-correction-submission'
import { EntityDetail } from '#/components/entity-page'
import { ImageViewer } from '#/components/image-viewer'
import { LocationMapLegend, LocationMapPlot } from '#/components/location-hierarchy-map'
import { LocationReference } from '#/components/location-reference'
import { PortraitGallery } from '#/components/portrait-gallery'
import { Grid, Inline, Stack } from '#/components/ui/layout'
import { Pill } from '#/components/ui/pill'
import { DEFAULT_LOCATION_ILLUSTRATION } from '#/definitions/media'
import type { Shop } from '#/definitions/shop'
import {
  entityRefForSlug,
  getEntity,
  locationAncestors,
  locationChildren,
  locationConnections,
  locationParent,
  locationTypeOf,
  visitedLocationSlugs,
} from '#/lib/campaign'
import { sourceRecordBySlug } from '#/lib/dm-campaign'
import { entityContextData } from '#/lib/entity-context-data'
import {
  buildLocationExplorationMap,
  buildLocationHierarchyMap,
  markUnvisitedPlaces,
} from '#/lib/location-hierarchy-map'
import { LocationTypeIcon, locationTypeLabel } from '#/lib/location-icons'
import { locationOnPlayerScreen } from '#/lib/player-screen-state'
import { publicEntityPageHead } from '#/lib/public-page-metadata'

export const Route = createFileRoute('/locations/detail/$slug')({
  loader: ({ params }) => {
    const entity = getEntity('location', params.slug)
    if (!entity) throw notFound()
    return entity
  },
  head: ({ params }) => publicEntityPageHead('location', params.slug),
  component: LocationDetailPage,
})

function LocationDetailPage() {
  const { slug } = Route.useParams()
  const entity = Route.useLoaderData()

  const location = entity.data
  const ancestors = locationAncestors(location)
  const parent = locationParent(location)
  const siblings = parent ? locationChildren(parent.slug) : []
  const children = locationChildren(slug)
  const connections = locationConnections(location)
  const visited = visitedLocationSlugs()
  const contextMap = parent
    ? markUnvisitedPlaces(buildLocationHierarchyMap(parent, siblings, location.slug), visited)
    : undefined
  const destinationMap = markUnvisitedPlaces(
    buildLocationExplorationMap(location, children, connections),
    visited,
  )
  const hasDestinations = destinationMap.points.length > 0
  const locationType = locationTypeOf(location)
  const illustrationAlt =
    location.illustration === DEFAULT_LOCATION_ILLUSTRATION
      ? `Location illustration forthcoming for ${location.name}`
      : `Illustration of ${location.name}`
  const about = (
    <Stack as="section" gap="md" data-location-section="about">
      <SectionLabel>About this place</SectionLabel>
      {location.notes ? (
        <ContentRenderer content={location.notes} />
      ) : (
        <p className="text-muted-foreground text-sm">No description recorded yet.</p>
      )}
    </Stack>
  )

  return (
    <EntityDetail
      kind="location"
      title={location.name}
      visual={false}
      headerContext={
        ancestors.length > 0 ? (
          <Inline as="p" gap="xs" wrap className="text-muted-foreground text-sm">
            {ancestors.map((ancestor, index) => (
              <Inline as="span" inline gap="xs" key={ancestor.slug}>
                {index > 0 ? <span className="opacity-50">›</span> : null}
                <LocationReference slug={ancestor.slug} />
              </Inline>
            ))}
          </Inline>
        ) : null
      }
      headerContent={
        <Stack gap="sm">
          {location.aliases?.length ? (
            <p className="text-muted-foreground text-sm">
              Also known as {location.aliases.join(', ')}
            </p>
          ) : null}
          {locationType ? (
            <Pill variant="secondary">
              <Inline as="span" inline gap="2xs">
                <LocationTypeIcon type={locationType} className="size-3" />
                {locationTypeLabel(locationType, true)}
              </Inline>
            </Pill>
          ) : null}
        </Stack>
      }
      dm={
        <>
          <DmFields kind="location" slug={entity.slug} />
          <LocationShop slug={entity.slug} />
        </>
      }
      correction={<EntityCorrectionSubmission entity={entity} />}
      context={
        <EntityContext key={`${entity.kind}:${entity.slug}`} data={entityContextData(entity)} />
      }
    >
      <Stack gap="2xl">
        <Stack as="section" gap="md" data-location-section="illustration">
          <SectionLabel>Location illustration</SectionLabel>
          <ImageViewer
            priority
            src={location.illustration}
            alt={illustrationAlt}
            title={location.name}
            eyebrow="Location illustration"
            accessibleLabel={`illustration of ${location.name}`}
            previewSizes="(min-width: 1280px) 1100px, calc(100vw - 2rem)"
            previewMaxWidth={1280}
            className="aspect-[16/7] min-h-64 w-full"
            playerScreen={locationOnPlayerScreen(entity.slug, 'illustration')}
          />
          {location.additionalPortraits ? (
            <PortraitGallery
              owner={entityRefForSlug('location', entity.slug)}
              kind="additional"
              subject={location.name}
              portraits={location.additionalPortraits}
            />
          ) : null}
        </Stack>
        {parent && contextMap ? (
          <Grid gap="2xl" lgTemplate="content-aside" align="start">
            {about}
            <Stack
              as="aside"
              gap="md"
              className="border-border bg-background/85 rounded-xl border p-4 shadow-lg backdrop-blur-[10px] lg:relative lg:-top-24 lg:z-10 lg:mr-5"
              data-location-section="context-map"
            >
              <MapSectionHeading
                eyebrow="Where you are"
                title={`Within ${parent.name}`}
                description={`${location.name} in context with the other places recorded within ${parent.name}.`}
              />
              <LocationMapPlot map={contextMap} label={`${location.name} within ${parent.name}`} />
              <LocationMapLegend map={contextMap} currentOnly />
              <LocationReference
                slug={parent.slug}
                label={`Open ${parent.name}`}
                unstyled
                className="text-primary group inline-flex min-h-9 items-center gap-2 self-start text-sm font-medium hover:underline"
              >
                {() => (
                  <>
                    Open parent location
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </>
                )}
              </LocationReference>
            </Stack>
          </Grid>
        ) : (
          about
        )}
        <Stack
          as="section"
          gap="lg"
          className="border-border border-t pt-8"
          data-location-section="destination-map"
        >
          <Inline gap="xl" align="end" justify="between" wrap>
            <MapSectionHeading
              eyebrow={hasDestinations ? 'Explore this place' : 'Location map'}
              title={hasDestinations ? `Explore ${location.name}` : `Map of ${location.name}`}
              description={
                connections.length > 0
                  ? 'Explore contained places and outgoing connections. A connection does not imply a return route.'
                  : children.length > 0
                    ? `Choose a place recorded directly within ${location.name}.`
                    : `No contained places or outgoing connections are currently recorded for ${location.name}.`
              }
            />
            {hasDestinations ? (
              <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
                Next step ↓
              </p>
            ) : null}
          </Inline>
          <NewPlaceOnMap
            parentKey={sourceRecordBySlug('location', slug)?.key}
            map={destinationMap}
            label={
              connections.length > 0
                ? `Places and connections in ${location.name}`
                : children.length > 0
                  ? `Places within ${location.name}`
                  : `Map of ${location.name}`
            }
          />
          {hasDestinations ? <LocationMapLegend map={destinationMap} compact /> : null}
        </Stack>
      </Stack>
    </EntityDetail>
  )
}

function MapSectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <Stack gap="2xs">
      <p className="text-primary text-xs font-semibold tracking-wider uppercase">{eyebrow}</p>
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <p className="text-muted-foreground text-sm">{description}</p>
    </Stack>
  )
}

function SectionLabel({ children }: { children: string }) {
  return (
    <h2 className="text-muted-foreground text-sm font-semibold tracking-wider uppercase">
      {children}
    </h2>
  )
}

/** The location's shop, read from the campaign source because stock is DM-only. */
function LocationShop({ slug }: { slug: string }) {
  const source = sourceRecordBySlug('location', slug)
  if (!source) return null
  return (
    <ShopPanel
      key={source.key}
      locationKey={source.key}
      shop={(source.record as { shop?: Shop }).shop}
    />
  )
}
