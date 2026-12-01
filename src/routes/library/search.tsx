import { createFileRoute, Link } from '@tanstack/react-router'
import { FlaskConical } from 'lucide-react'
import { useEffect, useState } from 'react'
import { z } from 'zod'

import { SearchInput } from '#/components/ui/search-input'
import { loadFullText, searchFullText, type FullTextResult } from '#/lib/library-fulltext'
import {
  browseLibrary,
  libraryBrowseTypes,
  libraryTypes,
  loadLibraryIndex,
  loadLibrarySearch,
  type LibraryType,
} from '#/lib/published-library'

const ENGINES = { ranked: 'Ranked (MiniSearch)', current: 'Current', both: 'Side by side' }
type Engine = keyof typeof ENGINES

const searchSchema = z.object({
  q: z.string().max(200).optional().catch(undefined),
  engine: z.enum(['ranked', 'current', 'both']).optional().catch(undefined),
  type: z.string().max(40).optional().catch(undefined),
  dm: z.literal(true).optional().catch(undefined),
  exact: z.literal(true).optional().catch(undefined),
})

export const Route = createFileRoute('/library/search')({
  head: () => ({ meta: [{ title: 'Search lab | The Lost Hope Library' }] }),
  validateSearch: searchSchema,
  ssr: false,
  component: SearchLab,
})

const control =
  'border-border bg-background hover:bg-muted inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm'
const selected = 'border-primary bg-primary/10 text-foreground'

type Current = { entries: ReturnType<typeof browseLibrary>; ms: number }

/**
 * Prototype: try ranked, typo-tolerant full-text search against the library's current search,
 * on the same query, side by side.
 */
function SearchLab() {
  const { q = '', engine = 'both', type: rawType, dm, exact } = Route.useSearch()
  const navigate = Route.useNavigate()
  const types = libraryBrowseTypes(Boolean(dm))
  const type = rawType && types.has(rawType as LibraryType) ? (rawType as LibraryType) : undefined
  const [input, setInput] = useState(q)
  const [status, setStatus] = useState<string>('Loading the library…')
  const [ranked, setRanked] = useState<FullTextResult>()
  const [current, setCurrent] = useState<Current>()

  useEffect(() => {
    let live = true
    setStatus('Loading the library and building the index…')
    void Promise.all([
      loadFullText(Boolean(dm)),
      loadLibraryIndex([...libraryBrowseTypes(Boolean(dm))]),
      loadLibrarySearch(Boolean(dm)),
    ]).then(([{ buildMs, size }]) => {
      if (live) setStatus(`${size.toLocaleString()} entries indexed in ${Math.round(buildMs)} ms`)
    })
    return () => {
      live = false
    }
  }, [dm])

  useEffect(() => {
    let live = true
    if (!q.trim()) {
      setRanked(undefined)
      setCurrent(undefined)
      return
    }
    void searchFullText(q, { dm: Boolean(dm), type, fuzzy: !exact }).then((result) => {
      if (live) setRanked(result)
    })
    // The current search reads every type, and leaves out what a player may not see.
    void Promise.all([loadLibraryIndex(), loadLibrarySearch(Boolean(dm))]).then(() => {
      if (!live) return
      const started = performance.now()
      const entries = browseLibrary(Boolean(dm), q, type)
      setCurrent({ entries, ms: performance.now() - started })
    })
    return () => {
      live = false
    }
  }, [q, dm, type, exact])

  const update = (next: Partial<z.infer<typeof searchSchema>>) =>
    void navigate({ search: (prev) => ({ ...prev, ...next }), replace: true })

  return (
    <div className="grid min-w-0 gap-5">
      <header className="grid gap-1">
        <h1 className="flex items-center gap-3 text-3xl font-bold">
          <FlaskConical aria-hidden="true" className="text-muted-foreground size-7" />
          Search lab
        </h1>
        <p className="text-muted-foreground text-sm">
          Prototype. Ranked search scores every entry by how well it matches (name first, then
          groups, summary and printed text), forgives typos, and matches the last word as you type.
          The current search keeps entries holding every word and sorts them by name.
        </p>
      </header>

      <form
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          update({ q: input.trim() || undefined })
        }}
      >
        <SearchInput
          aria-label="Search the library"
          value={input}
          placeholder="Try: beholdr, undead horse, regenerate troll, cloak of elvenkind"
          onChange={(event) => {
            setInput(event.target.value)
            update({ q: event.target.value.trim() || undefined })
          }}
        />
        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(ENGINES) as Engine[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={engine === key}
              className={`${control} ${engine === key ? selected : ''}`}
              onClick={() => update({ engine: key === 'both' ? undefined : key })}
            >
              {ENGINES[key]}
            </button>
          ))}
          <select
            aria-label="Kind of entry"
            className={control}
            value={type ?? ''}
            onChange={(event) => update({ type: event.target.value || undefined })}
          >
            <option value="">Everything</option>
            {[...types].map((key) => (
              <option key={key} value={key}>
                {libraryTypes[key]}
              </option>
            ))}
          </select>
          <label className={control}>
            <input
              type="checkbox"
              checked={!exact}
              onChange={(event) => update({ exact: event.target.checked ? undefined : true })}
            />
            Forgive typos
          </label>
          <label className={control}>
            <input
              type="checkbox"
              checked={Boolean(dm)}
              onChange={(event) => update({ dm: event.target.checked ? true : undefined })}
            />
            DM text
          </label>
          <span className="text-muted-foreground text-xs">{status}</span>
        </div>
      </form>

      {q && (
        <div className={engine === 'both' ? 'grid gap-6 lg:grid-cols-2' : 'grid gap-6'}>
          {engine !== 'current' && (
            <section className="grid content-start gap-2">
              <h2 className="text-lg font-semibold">
                Ranked{' '}
                {ranked && (
                  <span className="text-muted-foreground text-sm font-normal">
                    {ranked.total.toLocaleString()} found in {ranked.ms.toFixed(1)} ms
                    {ranked.partial && ', none held every word, so these hold some'}
                  </span>
                )}
              </h2>
              <ol className="grid gap-1">
                {ranked?.hits.map((hit) => (
                  <Result
                    key={hit.type + hit.slug}
                    dm={dm}
                    type={hit.type}
                    slug={hit.slug}
                    name={hit.name}
                    summary={hit.summary}
                    note={`score ${hit.score.toFixed(1)} · ${hit.matched
                      .map(({ term, fields }) => `${term} in ${fields.join(', ')}`)
                      .join('; ')}`}
                  />
                ))}
              </ol>
            </section>
          )}
          {engine !== 'ranked' && (
            <section className="grid content-start gap-2">
              <h2 className="text-lg font-semibold">
                Current{' '}
                {current && (
                  <span className="text-muted-foreground text-sm font-normal">
                    {current.entries.length.toLocaleString()} found in {current.ms.toFixed(1)} ms
                  </span>
                )}
              </h2>
              <ol className="grid gap-1">
                {current?.entries.slice(0, 100).map((entry) => (
                  <Result
                    key={entry.type + entry.slug + entry.group}
                    dm={dm}
                    type={entry.type}
                    slug={entry.slug}
                    name={entry.name}
                    summary={entry.summary}
                  />
                ))}
              </ol>
            </section>
          )}
        </div>
      )}
    </div>
  )
}

/** One search result: its name, kind and summary, and why it matched. */
function Result({
  dm,
  type,
  slug,
  name,
  summary,
  note,
}: {
  dm?: true
  type: LibraryType
  slug: string
  name: string
  summary: string
  note?: string
}) {
  return (
    <li className="border-border rounded-md border px-3 py-2">
      <div className="flex flex-wrap items-baseline gap-x-2">
        <Link
          to="/library/$type/$slug"
          params={{ type, slug }}
          search={{ dm }}
          className="font-semibold underline-offset-2 hover:underline"
        >
          {name}
        </Link>
        <span className="text-muted-foreground text-xs">{libraryTypes[type]}</span>
      </div>
      {summary && <p className="text-muted-foreground line-clamp-2 text-sm">{summary}</p>}
      {note && <p className="text-muted-foreground mt-1 font-mono text-[11px]">{note}</p>}
    </li>
  )
}
