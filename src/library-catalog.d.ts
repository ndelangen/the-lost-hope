declare module 'virtual:library-index' {
  import type { LibraryIndexRecord, LibraryType } from '#/lib/published-library-data'

  /** Every type the catalog holds, and those with entries a player may see. */
  export const types: readonly LibraryType[]
  export const playerTypes: readonly LibraryType[]
  /** The rules, whole: rules text links to them from every library page. */
  export const rules: readonly LibraryIndexRecord[]
  /** Every other type's entries, one module per type. */
  export const indexLoaders: Readonly<
    Partial<Record<LibraryType, () => Promise<{ default: readonly LibraryIndexRecord[] }>>>
  >
  export const detailLoaders: Readonly<
    Record<string, () => Promise<{ default: Readonly<Record<string, unknown>> }>>
  >
  /** `[type/slug, player words, DM words]` for every entry but the rules. */
  export const loadSearch: () => Promise<{ default: readonly [string, string, string][] }>
}

declare module 'virtual:library-names' {
  /**
   * `[type, slug, name, summary, DM only]` for every library entry and spell: what the site-wide
   * search lists before any printed text loads.
   */
  const names: readonly [string, string, string, string, 0 | 1][]
  export default names
}

declare module 'virtual:library-spell-words' {
  /** `[spell key, words]`: what site-wide search matches in each spell's text. */
  const words: readonly [string, string][]
  export default words
}
