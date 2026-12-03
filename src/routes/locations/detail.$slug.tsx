import { createFileRoute, notFound } from '@tanstack/react-router'
import { Maximize2, Minimize2 } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'

import { ContentRenderer } from '#/components/content-renderer'
import { useDmMode } from '#/components/dm-mode'
import { DmFields } from '#/components/dm/dm-fields'
import { NewPlaceOnMap } from '#/components/dm/new-place-on-map'
import { ShopPanel } from '#/components/dm/shop/shop-panel'
import { EntityContext } from '#/components/entity-context'
import { EntityCorrectionSubmission } from '#/components/entity-correction-submission'
import { EntityDetail } from '#/components/entity-page'
import { EntityReference } from '#/components/entity-reference'
import { ImageViewer } from '#/components/image-viewer'
import { LocationMapPlot } from '#/components/location-hierarchy-map'
import { LocationReference } from '#/components/location-reference'
import { ShowToPlayersButton } from '#/components/player-screen/show-to-players-button'
import { usePlayerScreen } from '#/components/player-screen/use-player-screen'
import { PortraitGallery } from '#/components/portrait-gallery'
import { Avatar } from '#/components/ui/avatar'
import { Inline, Stack } from '#/components/ui/layout'
import { Pill } from '#/components/ui/pill'
import { DEFAULT_AVATAR, DEFAULT_LOCATION_ILLUSTRATION } from '#/definitions/media'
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
import { canSaveRecords } from '#/lib/dev-records'
import { sourceRecordBySlug } from '#/lib/dm-campaign'
import { entityContextData, type ContextEntity } from '#/lib/entity-context-data'
import {
  buildLocationExplorationMap,
  buildLocationHierarchyMap,
  locationMapPointLabel,
  markUnvisitedPlaces,
  type LocationHierarchyMapModel,
} from '#/lib/location-hierarchy-map'
import { LocationIcon, LocationTypeIcon, locationTypeLabel } from '#/lib/location-icons'
import { locationPageContext } from '#/lib/location-page'
import {
  locationOnPlayerScreen,
  playerScreenShowing,
  samePlayerScreenImage,
  type PlayerScreenImage,
} from '#/lib/player-screen-state'
import { publicEntityPageHead } from '#/lib/public-page-metadata'
import { cn } from '#/lib/utils'

export const Route = createFileRoute('/locations/detail/$slug')({
  loader: ({ params }) => {
    const entity = getEntity('location', params.slug)
    if (!entity) throw notFound()
    return entity
  },
  head: ({ params }) => publicEntityPageHead('location', params.slug),
  component: LocationDetailPage,
})

/** What the large frame at the top shows: the picture, the place's own map, or the map around it. */
type LocationView = 'picture' | 'inside' | 'around'

const LAYOUT_KEY = 'location-page-layout'
type LocationLayout = { view: LocationView; wide: boolean }

/** The frame's tab and width, kept between visits so the DM's choice sticks. */
function useLocationLayout(): [LocationLayout, (next: LocationLayout) => void] {
  const [layout, setLayout] = useState<LocationLayout>({ view: 'picture', wide: false })
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LAYOUT_KEY) ?? 'null') as LocationLayout | null
      if (saved) setLayout({ view: saved.view, wide: Boolean(saved.wide) })
    } catch {
      // A missing or unreadable choice keeps the defaults.
    }
  }, [])
  return [
    layout,
    (next) => {
      setLayout(next)
      localStorage.setItem(LAYOUT_KEY, JSON.stringify(next))
    },
  ]
}

function LocationDetailPage() {
  const { slug } = Route.useParams()
  const entity = Route.useLoaderData()

  const location = entity.data
  const dmMode = useDmMode()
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
  const hasMapArt = !location.map.url.includes('placehold')
  const locationType = locationTypeOf(location)
  const { residents, context } = locationPageContext(entityContextData(entity), [
    ...(parent ? [parent.slug] : []),
    ...destinationMap.points.map((point) => point.slug),
  ])
  const illustrationAlt =
    location.illustration === DEFAULT_LOCATION_ILLUSTRATION
      ? `Location illustration forthcoming for ${location.name}`
      : `Illustration of ${location.name}`
  const views: { id: LocationView; label: string }[] = [
    { id: 'picture', label: 'Picture' },
    ...(hasDestinations || hasMapArt || (dmMode && canSaveRecords)
      ? [{ id: 'inside' as const, label: `Map of ${location.name}` }]
      : []),
    ...(parent && contextMap ? [{ id: 'around' as const, label: `Within ${parent.name}` }] : []),
  ]
  const [{ view: chosenView, wide }, setLayout] = useLocationLayout()
  const setView = (next: LocationView) => setLayout({ view: next, wide })
  const setWide = (next: boolean) => setLayout({ view: chosenView, wide: next })
  const threads = context.threads
  const hasShop = Boolean(
    (sourceRecordBySlug('location', slug)?.record as { shop?: Shop } | undefined)?.shop,
  )
  const view = views.some((option) => option.id === chosenView) ? chosenView : 'picture'
  const castMap =
    import.meta.env.DEV && view === 'inside' && hasMapArt
      ? locationOnPlayerScreen(slug, 'map')
      : import.meta.env.DEV && view === 'around' && parent && !parent.map.url.includes('placehold')
        ? locationOnPlayerScreen(parent.slug, 'map')
        : undefined
  const mapLabel =
    connections.length > 0
      ? `Places and connections in ${location.name}`
      : children.length > 0
        ? `Places within ${location.name}`
        : `Map of ${location.name}`

  return (
    <EntityDetail
      kind="location"
      title={location.name}
      visual={false}
      compact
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
        <Inline gap="sm" wrap align="center" className="flex-1">
          {locationType ? (
            <Pill variant="secondary">
              <Inline as="span" inline gap="2xs">
                <LocationTypeIcon type={locationType} className="size-3" />
                {locationTypeLabel(locationType, true)}
              </Inline>
            </Pill>
          ) : null}
          {location.aliases?.length ? (
            <p className="text-muted-foreground text-sm">
              Also known as {location.aliases.join(', ')}
            </p>
          ) : null}
          {hasShop ? null : (
            <div className="ml-auto">
              <LocationShop slug={entity.slug} />
            </div>
          )}
        </Inline>
      }
      correction={<EntityCorrectionSubmission entity={entity} />}
      context={null}
    >
      <div
        className={cn(
          'grid items-start gap-x-8 gap-y-6',
          'lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,1fr)_22rem]',
        )}
        data-location-section="overview"
      >
        <Stack gap="sm" className={cn('min-w-0', wide && 'lg:col-span-2')}>
          <Inline gap="sm" justify="between" align="center" wrap>
            {views.length > 1 ? (
              <div
                role="tablist"
                aria-label={`What to show of ${location.name}`}
                className="border-border inline-flex flex-wrap self-start rounded-lg border p-0.5"
              >
                {views.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={option.id === view}
                    className={cn(
                      'rounded-md px-3 py-1.5 text-sm',
                      option.id === view
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                    onClick={() => setView(option.id)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            ) : null}
            {castMap ? <MapCastControls selection={castMap} /> : null}
            <button
              type="button"
              aria-pressed={wide}
              className="text-muted-foreground hover:text-foreground ml-auto inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm max-lg:hidden"
              onClick={() => setWide(!wide)}
            >
              {wide ? (
                <Minimize2 className="size-4" aria-hidden />
              ) : (
                <Maximize2 className="size-4" aria-hidden />
              )}
              {wide ? 'Beside the text' : 'Full width'}
            </button>
          </Inline>
          {view === 'inside' ? (
            <div data-location-section="destination-map">
              <NewPlaceOnMap
                parentKey={sourceRecordBySlug('location', slug)?.key}
                map={destinationMap}
                label={mapLabel}
              />
            </div>
          ) : view === 'around' && parent && contextMap ? (
            <div data-location-section="context-map">
              <LocationMapPlot map={contextMap} label={`${location.name} within ${parent.name}`} />
            </div>
          ) : (
            <Stack gap="sm" data-location-section="illustration">
              <ImageViewer
                priority
                src={location.illustration}
                alt={illustrationAlt}
                title={location.name}
                eyebrow="Location illustration"
                accessibleLabel={`illustration of ${location.name}`}
                previewSizes="(min-width: 1024px) 760px, calc(100vw - 2rem)"
                previewMaxWidth={1280}
                className="aspect-[3/2] w-full"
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
          )}
        </Stack>
        <Stack
          gap="lg"
          className={cn(
            'min-w-0 lg:col-start-2 lg:row-span-2',
            wide ? 'lg:row-start-2' : 'lg:row-start-1',
          )}
        >
          <div data-location-section="about">
            {location.notes ? (
              <ContentRenderer content={location.notes} />
            ) : (
              <p className="text-muted-foreground text-sm">No description recorded yet.</p>
            )}
          </div>
          {residents.length > 0 ? (
            <Stack gap="xs" as="section" data-location-section="residents">
              <FactLabel>Who you find here</FactLabel>
              <ResidentList residents={residents} />
            </Stack>
          ) : null}
          {threads.length > 0 ? (
            <Stack gap="xs" as="section" data-location-section="threads">
              <FactLabel>Story threads</FactLabel>
              <ul className="space-y-1">
                {threads.map((thread) => (
                  <li key={thread.entity.slug} className="flex items-center gap-2 text-sm">
                    {thread.quest ? (
                      <Pill variant={thread.quest.status === 'open' ? 'warning' : 'success'}>
                        {thread.quest.status}
                      </Pill>
                    ) : null}
                    <span className="min-w-0 truncate">
                      <EntityReference {...thread.entity} />
                    </span>
                  </li>
                ))}
              </ul>
            </Stack>
          ) : null}
          <DmFields kind="location" slug={entity.slug} />
        </Stack>
        <Stack gap="xl" className="min-w-0 lg:col-start-1 lg:row-start-2">
          {hasDestinations ? (
            <Stack gap="xs" as="section" data-location-section="places">
              <FactLabel>{`Places in ${location.name} (${destinationMap.points.length})`}</FactLabel>
              <PlacesList map={destinationMap} />
            </Stack>
          ) : null}
          {hasShop ? <LocationShop slug={entity.slug} /> : null}
          <EntityContext
            key={`${entity.kind}:${entity.slug}`}
            data={{ ...context, threads: [] }}
            compact
          />
        </Stack>
      </div>
    </EntityDetail>
  )
}

/** The places inside a location and its outgoing connections, one compact row each. */
function PlacesList({ map }: { map: LocationHierarchyMapModel }) {
  return (
    <ul className="grid gap-x-3 sm:grid-cols-2 xl:grid-cols-3">
      {map.points.map((point) => (
        <li key={point.id} className="min-w-0">
          <LocationReference
            slug={point.slug}
            label={locationMapPointLabel(point)}
            unstyled
            className="hover:bg-accent/40 flex min-h-8 items-center gap-2 rounded-md px-2 py-0.5 text-sm"
          >
            {() => (
              <>
                <span
                  className={cn(
                    'border-primary/40 text-primary flex size-6 shrink-0 items-center justify-center rounded-full border',
                    point.unvisited && 'border-dashed opacity-70',
                    point.connection?.type === 'portal' && 'border-violet-500 text-violet-600',
                  )}
                >
                  <LocationIcon icon={point.icon} className="size-3" />
                </span>
                <span className="min-w-0 truncate">{locationMapPointLabel(point)}</span>
                {point.connection ? (
                  <span className="text-muted-foreground shrink-0 text-xs">
                    {point.connection.type}
                  </span>
                ) : null}
              </>
            )}
          </LocationReference>
        </li>
      ))}
    </ul>
  )
}

/** The people and creatures the party would most likely find at this place, a dense row each. */
function ResidentList({ residents }: { residents: ContextEntity[] }) {
  const [all, setAll] = useState(false)
  const limit = 6
  const shown = all || residents.length <= limit + 1 ? residents : residents.slice(0, limit)
  return (
    <ul className="grid grid-cols-2 gap-x-2 gap-y-0.5">
      {shown.map((resident) => {
        const record =
          resident.kind === 'npc' || resident.kind === 'beast'
            ? getEntity(resident.kind, resident.slug)?.data
            : undefined
        return (
          <li key={`${resident.kind}:${resident.slug}`} className="min-w-0">
            <EntityReference
              kind={resident.kind}
              slug={resident.slug}
              unstyled
              className="hover:bg-accent/40 flex min-h-7 items-center gap-1.5 rounded-md px-1 text-sm"
            >
              {({ label }) => (
                <>
                  <Avatar
                    src={record && 'avatar' in record ? record.avatar : DEFAULT_AVATAR}
                    sizes="20px"
                    maxWidth={64}
                    className="size-5"
                  />
                  <span className="min-w-0 truncate" title={label}>
                    {label}
                  </span>
                </>
              )}
            </EntityReference>
          </li>
        )
      })}
      {shown.length < residents.length ? (
        <li>
          <button
            type="button"
            className="text-primary min-h-7 px-1 text-sm hover:underline"
            onClick={() => setAll(true)}
          >
            +{residents.length - shown.length} more
          </button>
        </li>
      ) : null}
    </ul>
  )
}

/**
 * Puts the map in the frame on the player screen and, while it is there, switches its place
 * markers and legend on and off.
 */
function MapCastControls({ selection }: { selection: PlayerScreenImage }) {
  const [state, update] = usePlayerScreen()
  const onScreen = samePlayerScreenImage(selection, playerScreenShowing(state))
  const chip = (pressed: boolean, label: string, onClick: () => void) => (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
        pressed
          ? 'border-emerald-500/60 bg-emerald-600/20 text-emerald-700 dark:text-emerald-300'
          : 'border-border text-muted-foreground hover:text-foreground',
      )}
    >
      {label}
    </button>
  )
  return (
    <Inline gap="xs" align="center">
      <ShowToPlayersButton selection={selection} tone="card" compact className="h-9 w-9" />
      {onScreen ? (
        <>
          {chip(state.mapPlaces, 'Places', () =>
            update((current) => ({ ...current, mapPlaces: !current.mapPlaces })),
          )}
          {chip(state.mapLegend, 'Legend', () =>
            update((current) => ({ ...current, mapLegend: !current.mapLegend })),
          )}
        </>
      ) : null}
    </Inline>
  )
}

function FactLabel({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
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
