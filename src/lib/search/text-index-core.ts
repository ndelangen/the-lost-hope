import { createSearchIndex, rankSearch } from './engine'

/** An entry the full-text index holds: what it is searched by, and the group it lists under. */
export type TextDoc = {
  id: string
  group: string
  name: string
  summary: string
  /** Printed text a player may read, and what the entry is filed under. */
  body: string
  /** Printed text only the DM sees. */
  gm: string
}

export type TextQuery = {
  dm: boolean
  fuzzy?: boolean
  /** Only entries of these groups. */
  groups?: readonly string[]
}

export type TextResult = {
  results: { id: string; score: number; terms: string[] }[]
  partial: boolean
}

/**
 * The full-text index and its one way of searching, the same wherever it runs: in a worker, or on
 * the page where there is none (tests, the server).
 */
export function buildTextIndex(docs: readonly TextDoc[]) {
  const index = createSearchIndex<TextDoc>(['name', 'summary', 'body', 'gm'])
  index.addAll(docs)
  const byId = new Map(docs.map((doc) => [doc.id, doc]))
  return (query: string, { dm, fuzzy, groups }: TextQuery): TextResult => {
    const only = groups ? new Set(groups) : undefined
    const { results, partial } = rankSearch(index, query, {
      boost: { name: 6, summary: 1.5, body: 1, ...(dm && { gm: 0.8 }) },
      fuzzy,
      filter: only ? (id) => only.has(byId.get(id)!.group) : undefined,
      nameOf: (id) => byId.get(id)?.name,
      anyWord: true,
    })
    return {
      results: results.map(({ id, score, terms }) => ({ id: id as string, score, terms })),
      partial,
    }
  }
}
