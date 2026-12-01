import { createFileRoute } from '@tanstack/react-router'
import { EyeOff, Search as SearchIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { z } from 'zod'

import { useDmMode } from '#/components/dm-mode'
import { SiteHitLink } from '#/components/search/site-hit-link'
import { SiteHitPill } from '#/components/search/site-hit-pill'
import { SearchInput } from '#/components/ui/search-input'
import { searchLibraryText } from '#/lib/search/library-text'
import { searchCampaign, searchLibraryNames, type SiteGroupResult } from '#/lib/search/site-search'
import { cn } from '#/lib/utils'

const searchSchema = z.object({
  q: z.string().max(200).optional().catch(undefined),
  /** One group to show, such as `npc` or `library:spells`. */
  in: z.string().max(40).optional().catch(undefined),
  exact: z.literal(true).optional().catch(undefined),
})

export const Route = createFileRoute('/search')({
  head: () => ({ meta: [{ title: 'Search | The Lost Hope' }] }),
  validateSearch: searchSchema,
  ssr: false,
  component: SearchPage,
})

/** Hits a group shows before "Show all". */
const SHOWN = 12

const chip =
  'border-border bg-background hover:bg-muted inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm'
const chipOn = 'border-primary bg-primary/10 text-foreground'

type Results = {
  query: string
  campaign?: SiteGroupResult[]
  /** Library matches by name and summary, until the printed-text search is ready. */
  libraryNames?: SiteGroupResult[]
  libraryText?: SiteGroupResult[]
  partial?: boolean
}

/** Everything matching a query: campaign records first, then the library through its text. */
function SearchPage() {
  const { q = '', in: only, exact } = Route.useSearch()
  const navigate = Route.useNavigate()
  const dm = useDmMode()
  const [input, setInput] = useState(q)
  const [results, setResults] = useState<Results>({ query: '' })
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
  const term = q.trim()

  useEffect(() => setInput(q), [q])

  // A page opened without a search is only for typing into.
  const inputRef = useRef<HTMLInputElement>(null)
  const [arrivedEmpty] = useState(!q)
  useEffect(() => {
    if (arrivedEmpty) inputRef.current?.focus()
  }, [arrivedEmpty])

  useEffect(() => {
    setExpanded(new Set())
    if (!term) return
    let live = true
    const options = { dm, fuzzy: !exact }
    const merge = (next: Partial<Results>) =>
      live && setResults((last) => ({ ...(last.query === term ? last : {}), query: term, ...next }))
    void searchCampaign(term, options).then(({ groups, partial }) =>
      merge({ campaign: groups, partial }),
    )
    void searchLibraryNames(term, options).then(({ groups }) => merge({ libraryNames: groups }))
    void searchLibraryText(term, options).then(({ groups }) => merge({ libraryText: groups }))
    return () => {
      live = false
    }
  }, [term, dm, exact])

  const current = results.query === term ? results : { query: term }
  const library = current.libraryText ?? current.libraryNames ?? []
  const all = [...(current.campaign ?? []), ...library]
  const shown = only ? all.filter(({ group }) => group.key === only) : all
  const total = all.reduce((sum, { total: count }) => sum + count, 0)
  const loadingText = current.libraryText === undefined

  const update = (next: Partial<z.infer<typeof searchSchema>>) =>
    void navigate({ search: (prev) => ({ ...prev, ...next }), replace: true })

  return (
    <div className="grid min-w-0 grid-cols-1 gap-5">
      <header className="grid gap-3">
        <h1 className="flex items-center gap-3 text-3xl font-bold">
          <SearchIcon aria-hidden="true" className="text-muted-foreground size-7" />
          Search
        </h1>
        <SearchInput
          aria-label="Search the campaign and the library"
          value={input}
          ref={inputRef}
          placeholder="Search events, NPCs, places, creatures, spells, items…"
          onChange={(event) => {
            setInput(event.target.value)
            update({ q: event.target.value.trim() || undefined, in: undefined })
          }}
        />
        <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          {term ? (
            <span>
              {total.toLocaleString()} {total === 1 ? 'result' : 'results'}
              {current.partial ? ', none held every word, so these hold some' : ''}
              {loadingText ? '. Searching inside library text…' : ''}
            </span>
          ) : null}
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={!exact}
              onChange={(event) => update({ exact: event.target.checked ? undefined : true })}
            />
            Forgive typos
          </label>
          {dm ? <span>DM mode: DM-only records, scenes and arcs included</span> : null}
        </div>
      </header>

      {all.length > 1 ? (
        <nav aria-label="Narrow by kind" className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={!only}
            className={cn(chip, !only && chipOn)}
            onClick={() => update({ in: undefined })}
          >
            Everything
          </button>
          {all.map(({ group, total: count }) => (
            <button
              key={group.key}
              type="button"
              aria-pressed={only === group.key}
              className={cn(chip, only === group.key && chipOn)}
              onClick={() => update({ in: only === group.key ? undefined : group.key })}
            >
              {group.label}
              <span className="text-muted-foreground text-xs">{count.toLocaleString()}</span>
            </button>
          ))}
        </nav>
      ) : null}

      {term && !all.length && !loadingText ? <p>Nothing matches “{term}”.</p> : null}

      {shown.map(({ group, hits, total: count }) => {
        const open = only === group.key || expanded.has(group.key)
        const visible = open ? hits : hits.slice(0, SHOWN)
        return (
          <section key={group.key} className="grid gap-2" aria-labelledby={`group-${group.key}`}>
            <h2
              id={`group-${group.key}`}
              className="flex items-baseline gap-2 text-lg font-semibold"
            >
              {group.label}
              <span className="text-muted-foreground text-sm font-normal">
                {count.toLocaleString()}
              </span>
            </h2>
            <ol className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {visible.map((hit) => (
                <li key={hit.id} className="min-w-0">
                  <SiteHitLink
                    href={hit.href}
                    className="border-border hover:bg-muted flex h-full flex-col gap-0.5 rounded-md border px-3 py-2"
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-1.5 font-medium">
                        {hit.unmet ? (
                          <EyeOff
                            aria-label="Not met yet"
                            className="text-muted-foreground size-3.5 shrink-0"
                          />
                        ) : null}
                        <span className="truncate">{hit.name}</span>
                      </span>
                      <SiteHitPill group={hit.group} />
                    </span>
                    {hit.detail ? (
                      <span className="text-muted-foreground line-clamp-2 text-sm">
                        {hit.detail}
                      </span>
                    ) : null}
                  </SiteHitLink>
                </li>
              ))}
            </ol>
            {!open && hits.length > SHOWN ? (
              <button
                type="button"
                className="justify-self-start text-sm underline"
                onClick={() => setExpanded((last) => new Set([...last, group.key]))}
              >
                Show all {count.toLocaleString()} {group.label.toLowerCase()}
              </button>
            ) : null}
          </section>
        )
      })}
    </div>
  )
}
