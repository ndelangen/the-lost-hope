import { LOCATION_TYPE_LABELS, type LocationType } from '#/definitions/location'
import {
  contentToText,
  locationAbsolutePosition,
  locationActivityCount,
  locationParent,
  locationTree,
  locationTypeOf,
  mapPlottableLocations,
  type LocationTreeNode,
} from '#/lib/campaign'

import { rankList } from './search/engine'

const MAP_WIDTH = 1050
const MAP_HEIGHT = 700
const MAP_PADDING = 48

export type LocationMapModel = {
  width: number
  height: number
  connectors: {
    key: string
    x1: number
    y1: number
    x2: number
    y2: number
  }[]
  pins: {
    slug: string
    name: string
    icon?: string
    left: number
    top: number
  }[]
}

export function locationMapModel(activeTypes: Set<LocationType>): LocationMapModel {
  const plottable = mapPlottableLocations().filter((entity) => {
    const type = locationTypeOf(entity.data)
    return type ? activeTypes.has(type) : true
  })
  const visibleSlugs = new Set(plottable.map((entity) => entity.slug))
  const positions = plottable
    .map((entity) => locationAbsolutePosition(entity.data))
    .filter((position): position is [number, number] => position !== undefined)

  const xs = positions.map(([x]) => x)
  const ys = positions.map(([, y]) => y)
  const bounds =
    positions.length === 0
      ? { minX: 0, minY: 0, maxX: 900, maxY: 400 }
      : {
          minX: Math.min(...xs),
          minY: Math.min(...ys),
          maxX: Math.max(...xs),
          maxY: Math.max(...ys),
        }

  const scaleX = (x: number) => {
    const range = bounds.maxX - bounds.minX || 1
    return MAP_PADDING + ((x - bounds.minX) / range) * (MAP_WIDTH - MAP_PADDING * 2)
  }
  const scaleY = (y: number) => {
    const range = bounds.maxY - bounds.minY || 1
    return MAP_PADDING + ((y - bounds.minY) / range) * (MAP_HEIGHT - MAP_PADDING * 2)
  }

  const connectors = plottable.flatMap((entity) => {
    const parent = locationParent(entity.data)
    if (!parent || !locationParent(parent) || !visibleSlugs.has(parent.slug)) return []

    const childPosition = locationAbsolutePosition(entity.data)
    const parentPosition = locationAbsolutePosition(parent)
    if (!childPosition || !parentPosition) return []

    return [
      {
        key: `${parent.slug}-${entity.slug}`,
        x1: scaleX(parentPosition[0]),
        y1: scaleY(parentPosition[1]),
        x2: scaleX(childPosition[0]),
        y2: scaleY(childPosition[1]),
      },
    ]
  })

  const pins = plottable.flatMap((entity) => {
    const type = locationTypeOf(entity.data)
    const position = locationAbsolutePosition(entity.data)
    if (!position || !type) return []

    return [
      {
        slug: entity.slug,
        name: entity.data.name,
        icon: entity.data.icon,
        left: (scaleX(position[0]) / MAP_WIDTH) * 100,
        top: (scaleY(position[1]) / MAP_HEIGHT) * 100,
      },
    ]
  })

  return { width: MAP_WIDTH, height: MAP_HEIGHT, connectors, pins }
}

export type LocationDirectoryNode = {
  slug: string
  name: string
  icon?: string
  type?: LocationType
  teaser: string
  activityCount: number
  children: LocationDirectoryNode[]
}

function directoryNode(node: LocationTreeNode): LocationDirectoryNode {
  return {
    slug: node.slug,
    name: node.data.name,
    icon: node.data.icon,
    type: locationTypeOf(node.data),
    teaser: node.data.notes ? contentToText(node.data.notes) : '',
    activityCount: locationActivityCount(node.slug),
    children: node.children.map(directoryNode),
  }
}

export function locationDirectoryTree(): LocationDirectoryNode[] {
  return locationTree().map(directoryNode)
}

export function filterLocationDirectory(
  nodes: LocationDirectoryNode[],
  query: string,
  activeTypes: Set<LocationType>,
): LocationDirectoryNode[] {
  const flat = (list: LocationDirectoryNode[]): LocationDirectoryNode[] =>
    list.flatMap((node) => [node, ...flat(node.children)])
  // Matched the way every search matches: ranked words, forgiving a typo when they find little.
  const matched = query.trim()
    ? new Set(
        rankList(
          flat(nodes),
          query,
          (node) => node.name,
          (node) => `${node.teaser} ${node.type ? LOCATION_TYPE_LABELS[node.type] : ''}`,
        ),
      )
    : undefined
  const keep = (list: LocationDirectoryNode[]): LocationDirectoryNode[] =>
    list.flatMap((node) => {
      const typeMatch = node.type ? activeTypes.has(node.type) : true
      const children = keep(node.children)
      return (typeMatch && (!matched || matched.has(node))) || children.length > 0
        ? [{ ...node, children }]
        : []
    })
  return keep(nodes)
}
