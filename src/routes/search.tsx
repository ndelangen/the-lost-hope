import { createFileRoute } from '@tanstack/react-router'
import { Clock3 } from 'lucide-react'
import { Fragment, useEffect, useRef, useState } from 'react'
import { z } from 'zod'

import { useDmMode } from '#/components/dm-mode'
import {
  forgetSearches,
  rememberSearch,
  useRecentSearches,
} from '#/components/search/recent-searches'
import { digestSearch } from '#/components/search/search-digest'
import { siteGroupVisual } from '#/components/search/site-group-visual'
import { SiteHitCard } from '#/components/search/site-hit-card'
import { SiteHitLink } from '#/components/search/site-hit-link'
import { SiteHitThumb } from '#/components/search/site-hit-thumb'
import { SearchInput } from '#/components/ui/search-input'
import { searchLibraryText } from '#/lib/search/library-text'
import {
  searchCampaign,
  searchLibraryNames,
  siteGroup,
  type SiteGroupResult,
  type SiteHit,
} from '#/lib/search/site-search'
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

/** Hits a kind shows among the others, and how many more each "Show more" adds. */
const GLANCE = 6
const STEP = 60

const chip =
  'border-border bg-card hover:bg-muted inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-sm'
const chipOn = 'border-primary bg-primary/10 hover:bg-primary/10 font-medium'
const quiet = 'text-muted-foreground hover:text-foreground text-sm hover:underline'

type Results = {
  query: string
  campaign?: SiteGroupResult[]
  /** Library matches by name and summary, until the printed-text search is ready. */
  libraryNames?: SiteGroupResult[]
  libraryText?: SiteGroupResult[]
  partial?: boolean
}

/**
 * Everything matching a query: the likeliest record on top, then each kind, campaign before
 * library, with the library read through its printed text.
 */
function SearchPage() {
  const { q = '', in: only, exact } = Route.useSearch()
  const navigate = Route.useNavigate()
  const dm = useDmMode()
  const recent = useRecentSearches(dm)
  const [input, setInput] = useState(q)
  const [results, setResults] = useState<Results>({ query: '' })
  const [limits, setLimits] = useState<ReadonlyMap<string, number>>(new Map())
  const term = q.trim()

  useEffect(() => setInput(q), [q])

  // A page opened without a search is only for typing into.
  const inputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  const [arrivedEmpty] = useState(!q)
  useEffect(() => {
    if (arrivedEmpty) inputRef.current?.focus()
  }, [arrivedEmpty])

  // "/" returns to the box from anywhere on the page.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.target instanceof HTMLInputElement) return
      event.preventDefault()
      inputRef.current?.focus()
      inputRef.current?.select()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    setLimits(new Map())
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
  const campaign = current.campaign ?? []
  const library = current.libraryText ?? current.libraryNames ?? []
  const all = [...campaign, ...library]
  const total = all.reduce((sum, { total: count }) => sum + count, 0)
  const loadingText = current.libraryText === undefined
  const picked = all.find(({ group }) => group.key === only)
  // The top hit leads the page until one kind is picked.
  const top = picked ? undefined : digestSearch(term, campaign, library).top

  const update = (next: Partial<z.infer<typeof searchSchema>>) =>
    void navigate({ search: (prev) => ({ ...prev, ...next }), replace: true })
  const remember = (hit: SiteHit) => rememberSearch(term, dm, hit)

  /** ↑ and ↓ walk the hits; ↑ from the first returns to the box. */
  const walk = (event: React.KeyboardEvent, from: Element | null) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    const hits = [...(resultsRef.current?.querySelectorAll<HTMLElement>('[data-hit]') ?? [])]
    const at = from ? hits.indexOf(from as HTMLElement) : -1
    if (from && at < 0) return
    const next = event.key === 'ArrowDown' ? hits[at + 1] : at > 0 ? hits[at - 1] : inputRef.current
    if (!next) return
    event.preventDefault()
    next.focus()
  }

  return (
    <div className="grid min-w-0 grid-cols-1 gap-5">
      <header className="grid gap-3">
        <h1 className="sr-only">Search</h1>
        <SearchInput
          aria-label="Search the campaign and the library"
          value={input}
          ref={inputRef}
          autoComplete="off"
          placeholder="Search events, NPCs, places, creatures, spells, items…"
          className="bg-card h-12 text-base"
          onKeyDown={(event) => walk(event, null)}
          onChange={(event) => {
            setInput(event.target.value)
            update({ q: event.target.value.trim() || undefined, in: undefined })
          }}
        />
        {term ? (
          <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span aria-live="polite">
              {total.toLocaleString()} {total === 1 ? 'result' : 'results'}
              {current.partial ? '. None hold every word, so these hold some' : ''}
              {loadingText ? '. Reading library text…' : ''}
            </span>
            <label className="inline-flex items-center gap-1.5 sm:ml-auto">
              <input
                type="checkbox"
                checked={!exact}
                onChange={(event) => update({ exact: event.target.checked ? undefined : true })}
              />
              Forgive typos
            </label>
          </div>
        ) : null}
      </header>

      {all.length > 1 ? (
        <nav
          aria-label="Narrow by kind"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          <button
            type="button"
            aria-pressed={!picked}
            className={cn(chip, !picked && chipOn)}
            onClick={() => update({ in: undefined })}
          >
            Everything
            <span className="text-muted-foreground text-xs">{total.toLocaleString()}</span>
          </button>
          {all.map(({ group, total: count }, at) => {
            const { icon: Icon, accentClassName } = siteGroupVisual(group.key)
            const on = picked?.group.key === group.key
            return (
              <Fragment key={group.key}>
                {at === campaign.length ? (
                  <span className="text-muted-foreground shrink-0 self-center pl-2 text-xs font-semibold tracking-wide uppercase">
                    Library
                  </span>
                ) : null}
                <button
                  type="button"
                  aria-pressed={on}
                  aria-label={`${group.label}, ${count.toLocaleString()}`}
                  className={cn(chip, on && chipOn)}
                  onClick={() => update({ in: on ? undefined : group.key })}
                >
                  <Icon aria-hidden className={cn('size-3.5', accentClassName)} />
                  {group.label.replace(/^Library: /u, '')}
                  <span className="text-muted-foreground text-xs">{count.toLocaleString()}</span>
                </button>
              </Fragment>
            )
          })}
        </nav>
      ) : null}

      {term && !all.length && !loadingText ? (
        <p className="text-muted-foreground">
          Nothing matches “{term}”.{exact ? ' Try with “Forgive typos” on.' : ''}
        </p>
      ) : null}

      {!term ? (
        recent.queries.length + recent.opened.length ? (
          <section className="grid gap-3" aria-labelledby="recent-heading">
            <h2 id="recent-heading" className="flex items-baseline gap-3 text-lg font-semibold">
              Recent
              <button type="button" className={quiet + ' font-normal'} onClick={forgetSearches}>
                Clear
              </button>
            </h2>
            <div className="flex flex-wrap gap-2">
              {recent.queries.map(({ text }) => (
                <button
                  key={text}
                  type="button"
                  className={chip}
                  onClick={() => update({ q: text })}
                >
                  <Clock3 aria-hidden className="text-muted-foreground size-3.5" />
                  {text}
                </button>
              ))}
            </div>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {recent.opened.map((hit) => (
                <li key={hit.id} className="min-w-0">
                  <SiteHitLink
                    href={hit.href}
                    className="border-border bg-card hover:bg-muted flex items-center gap-3 rounded-lg border p-2.5"
                  >
                    <SiteHitThumb group={hit.group} picture={hit.picture} className="size-10" />
                    <span className="grid min-w-0">
                      <span className="truncate font-medium">{hit.name}</span>
                      <span className="text-muted-foreground text-xs">
                        {siteGroup(hit.group).noun}
                      </span>
                    </span>
                  </SiteHitLink>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <p className="text-muted-foreground">
            Type a name, a place or an idea. Searches and opened records show up here.
          </p>
        )
      ) : null}

      <div ref={resultsRef} className="grid min-w-0 gap-6">
        {top ? (
          <SiteHitCard
            hit={top}
            featured
            onOpen={() => remember(top)}
            onKeyDown={(event) => walk(event, event.currentTarget)}
          />
        ) : null}

        {(picked ? [picked] : all).map(({ group, hits, total: count }) => {
          const rest = top ? hits.filter(({ id }) => id !== top.id) : hits
          if (!rest.length) return null
          const limit = limits.get(group.key) ?? (picked ? STEP : GLANCE)
          const { icon: Icon, accentClassName } = siteGroupVisual(group.key)
          return (
            <section key={group.key} className="grid gap-2" aria-labelledby={`group-${group.key}`}>
              <h2
                id={`group-${group.key}`}
                className="flex items-center gap-2 text-sm font-semibold tracking-wide uppercase"
              >
                <Icon aria-hidden className={cn('size-4', accentClassName)} />
                {group.label}
                <span className="text-muted-foreground font-normal">{count.toLocaleString()}</span>
              </h2>
              <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {rest.slice(0, limit).map((hit) => (
                  <li key={hit.id} className="min-w-0">
                    <SiteHitCard
                      hit={hit}
                      onOpen={() => remember(hit)}
                      onKeyDown={(event) => walk(event, event.currentTarget)}
                    />
                  </li>
                ))}
              </ol>
              {rest.length > limit ? (
                <button
                  type="button"
                  className={cn(quiet, 'justify-self-start')}
                  onClick={() => setLimits((last) => new Map(last).set(group.key, limit + STEP))}
                >
                  Show {Math.min(STEP, rest.length - limit).toLocaleString()} more of{' '}
                  {count.toLocaleString()}
                </button>
              ) : null}
            </section>
          )
        })}
      </div>
    </div>
  )
}
