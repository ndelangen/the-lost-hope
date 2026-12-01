import { Link } from '@tanstack/react-router'
import { BookOpen, ImageOff } from 'lucide-react'
import { useEffect, useState } from 'react'

import { LibraryImage } from '#/components/library/library-image'
import { Highlighted } from '#/components/search/highlighted'
import {
  ListFilter,
  ListFind,
  ListSort,
  ListStatus,
  ListToolbar,
} from '#/components/ui/list-toolbar'
import { LoadMore } from '#/components/ui/load-more'
import { creatureSorts } from '#/lib/library-creature-facets'
import {
  libraryBrowseTypes,
  libraryBrowseView,
  loadLibraryIndex,
  loadLibrarySearch,
  warmLibraryBrowse,
  type LibraryBrowseView,
  type LibraryFilters,
} from '#/lib/published-library'
import { isLibraryType, libraryTypes, type LibraryType } from '#/lib/published-library-routing'
import { highlightRanges } from '#/lib/search/engine'
import { cn } from '#/lib/utils'

import { LibraryAttribution } from './library-attribution'

/** How long typing pauses before the list narrows: each change rebuilds the page's results. */
const TYPING_PAUSE = 250

const control =
  'border-border bg-background hover:bg-muted inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm'
const selected = 'border-primary bg-primary/10 text-foreground'

export function LibraryBrowse({
  dm,
  q,
  type,
  filters,
  page,
  view: loadedView,
  onSearch,
  onPage,
}: {
  dm?: true
  q?: string
  type?: LibraryType
  /** The group, and for creatures the type and habitat, the list is narrowed to. */
  filters?: LibraryFilters
  page?: number
  /** The results the route's loader built, without printed-text matches. */
  view: LibraryBrowseView
  onSearch: (query: string | undefined, filters: LibraryFilters) => void
  /** Show results through page `page`, as the reader nears the end of the list. */
  onPage: (page: number) => void
}) {
  const { group, creatureType, habitat, sort } = filters ?? {}
  // The page hydrates from the results its loader built, so it needs no library index first. A
  // search then widens to matches inside printed text once the index and search words load.
  const [widened, setWidened] = useState<{ for: LibraryBrowseView; view: LibraryBrowseView }>()
  // The list's search index builds while the reader looks, so the first letter typed is instant.
  useEffect(() => {
    void loadLibraryIndex(type ? [type] : undefined).then(() =>
      warmLibraryBrowse(type, Boolean(dm)),
    )
  }, [type, dm])
  useEffect(() => {
    if (!q) return
    let current = true
    const query = { dm: Boolean(dm), q, type, page, group, creatureType, habitat, sort }
    void Promise.all([loadLibraryIndex(type ? [type] : undefined), loadLibrarySearch(Boolean(dm))])
      // Built in small steps first, so widening the search never freezes the page.
      .then(() => warmLibraryBrowse(type, Boolean(dm)))
      .then(() => {
        if (current) setWidened({ for: loadedView, view: libraryBrowseView(query, true) })
      })
    return () => {
      current = false
    }
  }, [loadedView, dm, q, type, page, group, creatureType, habitat, sort])
  const view = q && widened?.for === loadedView ? widened.view : loadedView
  const { sections, total, pageCount, currentPage, pending, groups, creatureFilters } = view
  const shown = sections.reduce((count, section) => count + section.entries.length, 0)
  const availableTypes = libraryBrowseTypes(Boolean(dm))
  /** Change some filters, keeping the search and the rest. */
  const narrow = (next: LibraryFilters) =>
    onSearch(q, { group, creatureType, habitat, sort, ...next })

  return (
    <div className="grid min-w-0 gap-5">
      <header className="flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="flex items-center gap-3 text-3xl font-bold">
          <BookOpen aria-hidden="true" className="text-muted-foreground size-7" />
          {type ? libraryTypes[type] : 'Library'}
        </h1>
        {dm &&
          (type && libraryBrowseTypes(false).has(type) ? (
            <Link
              to="/library/$type"
              params={{ type }}
              search={{ q, group }}
              className="text-sm underline"
            >
              Return to player view
            </Link>
          ) : (
            <Link to="/library" search={{ q }} className="text-sm underline">
              Return to player view
            </Link>
          ))}
      </header>
      <nav aria-label="Library categories" className="flex flex-wrap gap-2">
        <Link
          to="/library"
          search={{ dm, q }}
          className={control}
          activeProps={{ className: selected }}
          activeOptions={{ exact: true, includeSearch: false }}
        >
          All entries
        </Link>
        {Object.entries(libraryTypes).map(([category, label]) => {
          if (!isLibraryType(category) || !availableTypes.has(category)) return null
          return (
            <Link
              key={category}
              to="/library/$type"
              params={{ type: category }}
              search={{ dm, q }}
              className={control}
              activeProps={{ className: selected }}
              activeOptions={{ exact: true, includeSearch: false }}
            >
              {label}
            </Link>
          )
        })}
        <Link to="/library/spells" search={{ dm }} className={control}>
          Spells
        </Link>
      </nav>
      <ListToolbar>
        <ListFind
          label={type ? `Find in ${libraryTypes[type]}` : 'Find in the library'}
          placeholder={
            type ? `Find in ${libraryTypes[type].toLowerCase()}…` : 'Find in the library…'
          }
          value={q ?? ''}
          debounce={TYPING_PAUSE}
          onChange={(text) =>
            onSearch(text.trim() || undefined, { group, creatureType, habitat, sort })
          }
        />
        {groups.length > 1 && (
          <ListFilter
            label={type === 'items' ? 'Shop type' : creatureFilters ? 'Challenge rating' : 'Group'}
            all={type === 'items' ? 'All shops' : creatureFilters ? 'Any' : 'All groups'}
            value={group}
            options={groups}
            onChange={(next) => narrow({ group: next })}
          />
        )}
        {creatureFilters && (
          <>
            <ListFilter
              label="Creature type"
              all="Any"
              value={creatureType}
              options={creatureFilters.types}
              onChange={(next) => narrow({ creatureType: next })}
            />
            <ListFilter
              label="Habitat"
              all="Any"
              value={habitat}
              options={creatureFilters.habitats}
              onChange={(next) => narrow({ habitat: next })}
            />
            <ListSort
              value={sort ?? 'cr'}
              options={creatureSorts}
              searching={Boolean(q)}
              // Low to high is the default, so the address leaves it out.
              onChange={(next) => narrow({ sort: next === 'cr' ? undefined : next })}
            />
          </>
        )}
      </ListToolbar>
      <ListStatus>
        {pending ? (
          'Searching…'
        ) : (
          <>
            {total.toLocaleString()} {total === 1 ? 'entry' : 'entries'}
            {q ? ', best match first' : ''}
            {shown < total && ` · showing ${shown.toLocaleString()}`}
          </>
        )}
      </ListStatus>
      {!total && !pending && <p>Try another search or filter.</p>}
      {sections.map(({ label, entries: cards }) => (
        <section key={label} className="grid gap-3">
          <h2 className="text-xl font-semibold">{label}</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {cards.map((entry) => (
              <li className="min-w-0" key={entry.type + '/' + entry.slug}>
                <Link
                  to="/library/$type/$slug"
                  params={{ type: entry.type, slug: entry.slug }}
                  search={{
                    dm,
                    q,
                    group,
                    creatureType,
                    habitat,
                    sort,
                    page: currentPage > 1 ? currentPage : undefined,
                    from: type ? undefined : 'all',
                  }}
                  className="border-border bg-card hover:border-primary focus-visible:border-primary flex h-full min-w-0 flex-col overflow-hidden rounded-lg border transition-colors"
                >
                  {entry.art ? (
                    <LibraryImage
                      src={entry.art.file}
                      alt=""
                      sizes="(min-width: 1280px) 156px, (min-width: 768px) 22vw, 46vw"
                      maxWidth={384}
                      loading="lazy"
                      className="bg-muted aspect-square w-full object-contain"
                    />
                  ) : entry.type !== 'rules' && entry.type !== 'ideas' ? (
                    <div
                      aria-hidden="true"
                      className="bg-muted text-muted-foreground grid aspect-square place-items-center"
                    >
                      <ImageOff className="size-6" />
                    </div>
                  ) : null}
                  <div className="grid gap-1 p-3">
                    <h3 className={cn('text-sm break-words', q ? 'font-normal' : 'font-semibold')}>
                      <Highlighted
                        text={entry.name}
                        ranges={highlightRanges(entry.name, entry.terms)}
                      />
                    </h3>
                    {entry.price && (
                      <span className="text-muted-foreground text-xs">{entry.price}</span>
                    )}
                    {entry.summary && (
                      <p className="text-muted-foreground line-clamp-3 text-xs">
                        <Highlighted
                          text={entry.summary}
                          ranges={highlightRanges(entry.summary, entry.terms)}
                        />
                      </p>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {currentPage < pageCount && (
        <LoadMore label="Show more" shown={shown} onMore={() => onPage(currentPage + 1)} />
      )}
      <LibraryAttribution versions={['srd-5-1', 'srd-5-2-1']} />
    </div>
  )
}
