import { useState, type PointerEvent } from 'react'

import { saveRecordEdits } from '#/lib/dev-records'
import { sourceRecordBySlug } from '#/lib/dm-campaign'
import {
  placeDraggedPoint,
  type LocationHierarchyMapModel,
  type MapFraction,
} from '#/lib/location-hierarchy-map'
import { LocationIcon } from '#/lib/location-icons'
import { keepMove, markMoveFailed, moveOnMap, usePendingMoves } from '#/lib/pending-map-moves'
import { cn } from '#/lib/utils'

type Drag = { slug: string; fraction: MapFraction }

/** Where the pointer is, as a fraction of the map box the dragged pin sits in. */
function fractionAt(event: PointerEvent<HTMLElement>): MapFraction {
  const box = (event.currentTarget.parentElement as HTMLElement).getBoundingClientRect()
  return [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height]
}

/**
 * Lets the DM drag the places on a location's map to new spots, saving each drop to its record.
 * Each drop is also kept in the browser until the data shows it (see `#/lib/pending-map-moves`),
 * so a save that fails or that another change writes over is not lost. Drawn over the map in the
 * same box as its markers; connections stay where they are.
 */
export function MovePlacesOverlay({
  map,
  mapKey,
  mapName,
  onStatus,
}: {
  map: LocationHierarchyMapModel
  mapKey: string
  mapName: string
  onStatus: (message: string | undefined) => void
}) {
  const [drag, setDrag] = useState<Drag>()
  const pending = usePendingMoves()
  const { width, height } = map.asset
  const places = map.points
    .filter((point) => !point.connection)
    .map((point) => {
      const move = pending.find((candidate) => candidate.slug === point.slug)
      return {
        slug: point.slug,
        name: point.name,
        icon: point.icon,
        at: move
          ? moveOnMap(move, map.asset)
          : ([(point.left / 100) * width, (point.top / 100) * height] as [number, number]),
      }
    })

  const others = (slug: string) => places.filter((place) => place.slug !== slug)

  const drop = async (slug: string, fraction: MapFraction) => {
    const place = places.find((candidate) => candidate.slug === slug)
    const source = sourceRecordBySlug('location', slug)
    if (!place || !source) return
    const { at, blockedBy } = placeDraggedPoint(fraction, map.asset, others(slug))
    if (blockedBy) {
      onStatus(`Not moved: ${place.name} would overlap ${blockedBy}.`)
      return
    }
    const before = (source.record as { at?: [number, number] }).at
    keepMove({
      key: source.key,
      slug,
      name: place.name,
      mapKey,
      mapName,
      mapSize: [width, height],
      at,
      ...(before ? { from: before } : {}),
    })
    onStatus(`Saving ${place.name}…`)
    try {
      await saveRecordEdits('location', source.key, [
        { op: 'set', path: ['at'], value: at, overwrite: true },
      ])
      onStatus(`${place.name} moved.`)
    } catch (failure) {
      const message = (failure as Error).message
      markMoveFailed(source.key, message)
      onStatus(`${place.name} is kept here but not saved: ${message}`)
    }
  }

  return (
    <div className="absolute inset-0 ring-2 ring-amber-500/60 ring-inset">
      {places.map((place) => {
        const live = drag?.slug === place.slug ? drag : undefined
        const preview = live
          ? placeDraggedPoint(live.fraction, map.asset, others(place.slug))
          : undefined
        const [x, y] = preview?.at ?? place.at
        return (
          <button
            key={place.slug}
            type="button"
            aria-label={`Drag ${place.name} to a new spot`}
            title={preview?.blockedBy ? `Overlaps ${preview.blockedBy}` : place.name}
            className={cn(
              'bg-background absolute flex size-9 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none items-center justify-center rounded-full border-2 border-amber-500 text-amber-700 shadow-md dark:text-amber-300',
              live && 'cursor-grabbing ring-4 ring-amber-500/40',
              preview?.blockedBy && 'border-red-500 ring-red-500/40',
            )}
            style={{ left: `${(x / width) * 100}%`, top: `${(y / height) * 100}%` }}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId)
              setDrag({ slug: place.slug, fraction: fractionAt(event) })
            }}
            onPointerMove={(event) => {
              if (drag?.slug === place.slug)
                setDrag({ slug: place.slug, fraction: fractionAt(event) })
            }}
            onPointerUp={(event) => {
              if (drag?.slug !== place.slug) return
              setDrag(undefined)
              void drop(place.slug, fractionAt(event))
            }}
            onPointerCancel={() => setDrag(undefined)}
          >
            <LocationIcon icon={place.icon} className="size-4" />
          </button>
        )
      })}
    </div>
  )
}
