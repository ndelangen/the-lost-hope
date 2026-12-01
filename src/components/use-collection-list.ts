import { useEffect, useMemo, useState } from 'react'

import {
  collectionItems,
  collectionOrderStorageKey,
  defaultCollectionOrder,
  parseCollectionOrder,
  type CollectionOrder,
} from '#/lib/collection-order'
import type { EntityCollectionKind } from '#/lib/entity-page-data'
import { rankListMatches } from '#/lib/search/engine'

/**
 * A campaign list's state: what it is narrowed to, and its order, which the browser remembers
 * between visits. A search shows the best matches first, whatever the order.
 */
export function useCollectionList(kind: EntityCollectionKind) {
  const fallback = defaultCollectionOrder(kind)
  const [order, setOrder] = useState<CollectionOrder>(fallback)
  const [query, setQuery] = useState('')

  useEffect(() => {
    try {
      setOrder(
        parseCollectionOrder(localStorage.getItem(collectionOrderStorageKey(kind)), fallback),
      )
    } catch {
      // Keep the default when browser storage is unavailable.
    }
  }, [kind, fallback])

  const ordered = useMemo(() => collectionItems(kind, order), [kind, order])
  const matches = useMemo(
    () =>
      rankListMatches(
        ordered,
        query,
        (item) => item.name,
        (item) => item.description ?? '',
      ),
    [ordered, query],
  )
  const items = useMemo(() => matches.map(({ item }) => item), [matches])
  /** Where the search matched each name, for highlighting. */
  const nameMatches = useMemo(
    () => new Map(matches.map(({ item, name }) => [item, name])),
    [matches],
  )

  function changeOrder(value: CollectionOrder) {
    setOrder(value)
    try {
      localStorage.setItem(collectionOrderStorageKey(kind), value)
    } catch {
      // Sorting still works for this visit when storage is unavailable.
    }
  }

  return {
    items,
    nameMatches,
    total: ordered.length,
    query,
    onQueryChange: setQuery,
    order,
    onOrderChange: changeOrder,
  }
}
