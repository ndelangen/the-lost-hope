import type { ContextEntity, EntityContextData } from '#/lib/entity-context-data'

/** Connection labels the location page shows in its own header and places list. */
const SHOWN_ABOVE = new Set(['Contains', 'Within', 'Home of', 'Base of'])

/**
 * Split a location's context into who lives there, shown at the top of the page, and the rest.
 * The rest leaves out what the page already shows above it: the parent, the places inside and
 * the residents, so each appears once.
 */
export function locationPageContext(
  data: EntityContextData,
  shownPlaces: readonly string[],
): { residents: ContextEntity[]; context: EntityContextData } {
  const residents = data.connections
    .filter((connection) => connection.label === 'Home of' || connection.label === 'Base of')
    .map((connection) => connection.target)
  const shown = new Set([
    ...shownPlaces.map((slug) => `location:${slug}`),
    ...residents.map((resident) => `${resident.kind}:${resident.slug}`),
  ])
  return {
    residents,
    context: {
      ...data,
      connections: data.connections.filter((connection) => !SHOWN_ABOVE.has(connection.label)),
      sources: data.sources.filter(
        (source) => !shown.has(`${source.entity.kind}:${source.entity.slug}`),
      ),
    },
  }
}
