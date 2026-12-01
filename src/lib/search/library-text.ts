import { libraryRecords, loadLibrarySearch, searchWords } from '#/lib/published-library-data'

import { highlightRanges } from './engine'
import { siteGroup, type SiteGroupKey, type SiteGroupResult, type SiteHit } from './site-search'
import { createTextIndex, type TextDoc, type TextIndex } from './text-index'

/**
 * The library searched through its printed text as well as names and summaries: what "See all
 * results" uses. It builds from the list of names, the printed-text words and the spells' words,
 * which load once, the first time someone searches this deep; it needs no browsing index. The
 * index itself is built and searched off the page's thread where the browser allows it.
 */

type Shown = { group: SiteGroupKey; name: string; summary: string; href: string }

type Built = { index: TextIndex; shown: Map<string, Shown> }

const built = new Map<boolean, Promise<Built>>()

const sectionsText = (sections: readonly { title: string; lines: readonly string[] }[] = []) =>
  sections.flatMap(({ title, lines }) => [title, ...lines]).join(' ')

async function build(dm: boolean): Promise<Built> {
  const [, { default: names }, { default: spellWords }] = await Promise.all([
    loadLibrarySearch(dm),
    import('virtual:library-names'),
    import('virtual:library-spell-words'),
  ])
  const query = dm ? '?dm=true' : ''
  const spellText = new Map(spellWords)
  // Rules are always loaded, with their text: rules text links to them from every library page.
  const rules = new Map(libraryRecords(['rules']).map((record) => [record.slug, record]))
  const docs: TextDoc[] = []
  const shown = new Map<string, Shown>()
  for (const [type, slug, name, summary, gmOnly] of names) {
    if (gmOnly && !dm) continue
    const id = `${type}/${slug}`
    const rule = type === 'rules' ? rules.get(slug) : undefined
    const printed = searchWords.get(id)
    docs.push({
      id,
      group: `library:${type}` as SiteGroupKey,
      name,
      summary,
      body:
        type === 'spells'
          ? (spellText.get(slug) ?? '')
          : rule
            ? rule.printings.map(({ player }) => sectionsText(player)).join(' ')
            : (printed?.player ?? ''),
      gm: !dm
        ? ''
        : rule
          ? rule.printings.map(({ gm }) => sectionsText(gm)).join(' ')
          : (printed?.gm ?? ''),
    })
    shown.set(id, {
      group: `library:${type}` as SiteGroupKey,
      name,
      summary,
      href: `/library/${type}/${slug}${query}`,
    })
  }
  return { index: await createTextIndex(docs), shown }
}

function builtFor(dm: boolean) {
  let pending = built.get(dm)
  if (!pending) {
    pending = build(dm)
    built.set(dm, pending)
  }
  return pending
}

/** Start loading and building the full-text index, such as when the results page opens. */
export function warmLibraryText(dm: boolean) {
  void builtFor(dm)
}

export type LibraryTextOptions = {
  dm: boolean
  fuzzy?: boolean
  /** Only these groups, such as `library:monsters`. */
  groups?: ReadonlySet<SiteGroupKey>
}

/** Library entries matching a query anywhere in their text, best first, grouped by type. */
export async function searchLibraryText(query: string, options: LibraryTextOptions) {
  const { index, shown } = await builtFor(options.dm)
  const { results, partial } = await index.search(query, {
    dm: options.dm,
    fuzzy: options.fuzzy,
    groups: options.groups ? [...options.groups] : undefined,
  })
  const grouped = new Map<SiteGroupKey, SiteHit[]>()
  for (const { id, score, terms } of results) {
    const doc = shown.get(id)
    if (!doc) continue
    const hits = grouped.get(doc.group) ?? []
    hits.push({
      id,
      group: doc.group,
      name: doc.name,
      detail: doc.summary,
      href: doc.href,
      score,
      matched: {
        name: highlightRanges(doc.name, terms),
        detail: highlightRanges(doc.summary, terms),
      },
    })
    grouped.set(doc.group, hits)
  }
  const groups: SiteGroupResult[] = [...grouped].map(([key, hits]) => ({
    group: siteGroup(key),
    hits,
    total: hits.length,
  }))
  return { groups, total: results.length, partial }
}
