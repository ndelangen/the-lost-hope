import { createFileRoute } from '@tanstack/react-router'
import { Maximize } from 'lucide-react'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { z } from 'zod'

import { FleetBattleOnScreen } from '#/components/player-screen/fleet-battle-on-screen'
import { FleetRosterOnScreen } from '#/components/player-screen/fleet-roster-on-screen'
import { GridOverlay } from '#/components/player-screen/grid-overlay'
import { GroupSaveOnScreen } from '#/components/player-screen/group-save-on-screen'
import { PointerMarksOverlay } from '#/components/player-screen/pointer-marks'
import { TurnOrderOnScreen } from '#/components/player-screen/turn-order-on-screen'
import {
  useAnnouncePlayerScreen,
  usePlayerScreen,
  usePlayerScreenPointer,
} from '#/components/player-screen/use-player-screen'
import { ResponsiveImage } from '#/components/responsive-image'
import { sceneGroupSaves } from '#/lib/group-save'
import { locationMapPointLabel, type LocationHierarchyMapPoint } from '#/lib/location-hierarchy-map'
import { LocationIcon } from '#/lib/location-icons'
import { resolvePlayerScreenImage } from '#/lib/player-screen'
import { DEFAULT_PLAYER_SCREEN_GRID } from '#/lib/player-screen-grid'
import { playerScreenMapPlaces } from '#/lib/player-screen-map'
import {
  playerScreenGridFor,
  playerScreenImageId,
  playerScreenShowing,
  showOnPlayerScreen,
} from '#/lib/player-screen-state'
import { responsiveImageFor } from '#/lib/public-media'
import { cn } from '#/lib/utils'

const JimsLetterOnScreen = lazy(() =>
  import('#/components/player-screen/jims-letter-on-screen').then((module) => ({
    default: module.JimsLetterOnScreen,
  })),
)

const StillAliveOnScreen = lazy(() =>
  import('#/components/player-screen/still-alive-on-screen').then((module) => ({
    default: module.StillAliveOnScreen,
  })),
)

/** The player-facing screen: a bare, full-window picture the DM picks from another window. */
/**
 * A link can open the player screen on a fleet: `/display?fleet=tempest_family&screen=battle`. The
 * screen puts it up, then drops the query so a reload keeps whatever the DM shows next.
 */
const displaySearchSchema = z.object({
  fleet: z.string().min(1).optional(),
  screen: z.enum(['roster', 'battle']).optional(),
})

export const Route = createFileRoute('/display')({
  validateSearch: displaySearchSchema,
  head: () => ({
    meta: [{ title: 'Player screen' }],
  }),
  component: PlayerScreenPage,
})

function PlayerScreenPage() {
  const [state, update] = usePlayerScreen()
  const { fleet, screen } = Route.useSearch()
  const navigate = Route.useNavigate()
  useEffect(() => {
    if (!fleet) return
    update((current) =>
      showOnPlayerScreen(current, {
        image: screen === 'roster' ? 'fleet' : 'fleet-battle',
        ref: { ref: 'organization', key: fleet },
      }),
    )
    void navigate({ search: {}, replace: true })
  }, [fleet, screen, update, navigate])
  const showing = playerScreenShowing(state)
  const captions = state.captions
  useAnnouncePlayerScreen()
  const image = showing ? resolvePlayerScreenImage(showing) : undefined
  const caption = captions ? image?.playerCaption : undefined
  const size = image?.src ? responsiveImageFor(image.src) : undefined
  const sceneKey = showing?.ref.ref === 'scene' ? showing.ref.key : undefined
  const groupSaves = useMemo(() => (sceneKey ? sceneGroupSaves(sceneKey) : []), [sceneKey])
  const grid = showing ? playerScreenGridFor(state, showing) : DEFAULT_PLAYER_SCREEN_GRID
  const mapKey = showing?.image === 'map' ? showing.ref.key : undefined
  const mapPlaces = useMemo(() => (mapKey ? playerScreenMapPlaces(mapKey) : []), [mapKey])
  const marks = usePlayerScreenPointer(showing ? playerScreenImageId(showing) : undefined)
  const idle = useIdleCursor()
  const fullscreen = useIsFullscreen()
  useEffect(() => {
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div
      className={cn(
        'fixed inset-0 overflow-hidden bg-black text-white select-none',
        idle && 'cursor-none',
      )}
      onDoubleClick={toggleFullscreen}
    >
      {image?.src && showing ? (
        // Fills the edges a picture leaves when its shape differs from the screen's.
        <ResponsiveImage
          key={`backdrop:${playerScreenImageId(showing)}`}
          src={image.src}
          alt=""
          sizes="640px"
          maxWidth={640}
          loading="eager"
          aria-hidden
          className="animate-in fade-in absolute inset-0 size-full scale-125 object-cover blur-[100px] brightness-75 duration-700"
        />
      ) : null}
      {image && showing ? (
        <figure
          key={playerScreenImageId(showing)}
          className={cn(
            'animate-in fade-in absolute top-1/2 left-1/2 m-0 -translate-x-1/2 -translate-y-1/2 [container-type:size] duration-700',
            state.rotation === 0 ? 'h-dvh w-dvw' : 'h-dvw w-dvh',
          )}
          style={state.rotation === 0 ? undefined : { rotate: `${state.rotation}deg` }}
        >
          {image.src && size ? (
            // A box the picture's own shape, so the grid lines up with the art at any size.
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{
                width: `min(100cqw, 100cqh * ${size.width / size.height})`,
                aspectRatio: `${size.width} / ${size.height}`,
              }}
            >
              <ResponsiveImage
                src={image.src}
                alt={caption ?? ''}
                sizes="100vw"
                loading="eager"
                className="absolute inset-0 size-full"
              />
              {grid.on ? <GridOverlay grid={grid} width={size.width} height={size.height} /> : null}
              {state.mapPlaces ? <MapPlacesOverlay places={mapPlaces} /> : null}
              <PointerMarksOverlay marks={marks} size="8vmin" />
            </div>
          ) : image.src ? (
            <ResponsiveImage
              src={image.src}
              alt={caption ?? ''}
              sizes="100vw"
              loading="eager"
              className="absolute inset-0 size-full object-contain"
            />
          ) : showing.image === 'fleet' ? (
            <FleetRosterOnScreen owner={showing.ref.key} />
          ) : showing.image === 'fleet-battle' ? (
            <FleetBattleOnScreen owner={showing.ref.key} />
          ) : (
            <Suspense fallback={null}>
              {showing.ref.key === 'still_alive' ? <StillAliveOnScreen /> : <JimsLetterOnScreen />}
            </Suspense>
          )}
          {caption ? (
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-[4vw] pt-24 pb-[3vw]">
              <span className="text-[clamp(2rem,4.5vw,5rem)] font-bold tracking-tight [text-shadow:0_4px_24px_rgb(0_0_0/0.8)]">
                {caption}
              </span>
            </figcaption>
          ) : null}
        </figure>
      ) : null}
      {state.mapLegend && mapPlaces.length > 0 ? <MapLegendOnScreen places={mapPlaces} /> : null}
      {state.turnOrder ? <TurnOrderOnScreen /> : null}
      {image
        ? groupSaves.map(({ storageKey, save }) => (
            <GroupSaveOnScreen key={storageKey} storageKey={storageKey} save={save} />
          ))
        : null}

      {fullscreen ? null : (
        <button
          type="button"
          onClick={toggleFullscreen}
          className={cn(
            'absolute top-6 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full bg-white/10 px-6 py-3 text-lg font-medium text-white ring-1 ring-white/20 backdrop-blur transition-opacity hover:bg-white/20',
            idle && 'opacity-0',
          )}
        >
          <Maximize className="size-5" aria-hidden />
          Go full screen (F)
        </button>
      )}
    </div>
  )
}

/** The places on a location's map, as markers at their spots on the art. */
function MapPlacesOverlay({ places }: { places: readonly LocationHierarchyMapPoint[] }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {places.map((place) => (
        <span
          key={place.id}
          className="animate-in fade-in absolute flex size-[5vmin] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[0.4vmin] border-white bg-black/70 shadow-[0_0.5vmin_2vmin_rgb(0_0_0/0.6)] duration-500"
          style={{ left: `${place.left}%`, top: `${place.top}%` }}
        >
          <LocationIcon icon={place.icon} className="size-[2.6vmin]" />
        </span>
      ))}
    </div>
  )
}

/** The map's places by name, with the icons their markers use. */
function MapLegendOnScreen({ places }: { places: readonly LocationHierarchyMapPoint[] }) {
  return (
    <ul className="animate-in fade-in absolute top-[3vmin] right-[3vmin] grid max-h-[90dvh] gap-[1vmin] overflow-hidden rounded-[2vmin] bg-black/70 p-[2.5vmin] ring-1 ring-white/20 backdrop-blur duration-500">
      {places.map((place) => (
        <li key={place.id} className="flex items-center gap-[1.5vmin] text-[2.4vmin] font-medium">
          <span className="flex size-[4vmin] shrink-0 items-center justify-center rounded-full border-[0.3vmin] border-white">
            <LocationIcon icon={place.icon} className="size-[2.2vmin]" />
          </span>
          {locationMapPointLabel(place)}
        </li>
      ))}
    </ul>
  )
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key === 'f' || event.key === 'F') toggleFullscreen()
}

function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen()
  else void document.documentElement.requestFullscreen().catch(() => {})
}

function useIsFullscreen(): boolean {
  const [fullscreen, setFullscreen] = useState(false)
  useEffect(() => {
    const update = () => setFullscreen(!!document.fullscreenElement)
    update()
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])
  return fullscreen
}

/** Hides the pointer and controls once the mouse rests, so players see only the picture. */
function useIdleCursor(delay = 2500): boolean {
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    let timer = window.setTimeout(() => setIdle(true), delay)
    const wake = () => {
      setIdle(false)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setIdle(true), delay)
    }
    window.addEventListener('pointermove', wake)
    window.addEventListener('keydown', wake)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('pointermove', wake)
      window.removeEventListener('keydown', wake)
    }
  }, [delay])
  return idle
}
