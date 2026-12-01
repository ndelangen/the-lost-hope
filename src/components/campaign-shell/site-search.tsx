import { useNavigate } from '@tanstack/react-router'
import { ArrowRight, Clock3, CornerDownLeft } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

import { useDmMode } from '#/components/dm-mode'
import { Highlighted } from '#/components/search/highlighted'
import {
  forgetSearches,
  rememberSearch,
  useRecentSearches,
} from '#/components/search/recent-searches'
import { DIGEST_LIMITS, digestSearch } from '#/components/search/search-digest'
import { siteGroupVisual } from '#/components/search/site-group-visual'
import { SiteHitLink } from '#/components/search/site-hit-link'
import { SiteHitMeta } from '#/components/search/site-hit-meta'
import { SiteHitThumb } from '#/components/search/site-hit-thumb'
import { SearchInput } from '#/components/ui/search-input'
import {
  searchCampaign,
  searchLibraryNames,
  siteGroup,
  warmSiteSearch,
  type SiteGroupResult,
  type SiteHit,
} from '#/lib/search/site-search'
import { cn } from '#/lib/utils'

type SiteSearchProps = {
  query: string
  onQueryChange: (value: string) => void
  onNavigate?: () => void
  className?: string
  inputClassName?: string
  /** Where the results open, such as wider than a narrow header box. Full width by default. */
  panelClassName?: string
}

type Found = { query: string; campaign?: SiteGroupResult[]; library?: SiteGroupResult[] }

/** One stop of the arrow keys: a hit to open, a past search to run again, or "See all". */
type Row =
  | { type: 'hit'; href: string; hit?: SiteHit }
  | { type: 'query'; text: string }
  | { type: 'all' }

const searchHref = (q: string, only?: string) =>
  `/search?${new URLSearchParams({ q, ...(only && { in: only }) }).toString()}`

const heading =
  'text-muted-foreground flex items-center justify-between px-3 pt-2.5 pb-1 text-[11px] font-semibold tracking-wide uppercase'

/** Room kept under the results: a margin, and in local dev the player-screen dock. */
const BELOW = import.meta.env.DEV ? 96 : 16

/** A press on a row keeps the box focused, so the panel stays open until the row acts. */
const keepFocus = (event: React.MouseEvent) => event.preventDefault()

/**
 * The header search (⌘K): the likeliest record on top, then a few hits of each kind, campaign
 * before library, and "See all" for the rest. Empty, it offers what was searched and opened
 * lately. In DM mode it also finds DM-only records, scenes and arcs.
 */
export function SiteSearch({
  query,
  onQueryChange,
  onNavigate,
  className,
  inputClassName,
  panelClassName,
}: SiteSearchProps) {
  const navigate = useNavigate()
  const dm = useDmMode()
  const recent = useRecentSearches(dm)
  const listId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [panelHeight, setPanelHeight] = useState<number>()
  const [open, setOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [found, setFound] = useState<Found>({ query: '' })
  const [shortcut, setShortcut] = useState<string>()

  const term = query.trim()
  useEffect(() => {
    // A search starts on its top hit; the recent list starts with nothing picked.
    setSelectedIndex(term ? 0 : -1)
    if (!term) return
    let live = true
    // One more than shown, because the top hit leaves its group.
    const options = { dm, perGroup: DIGEST_LIMITS.perGroup + 1 }
    const merge = (next: Partial<Found>) =>
      live && setFound((last) => ({ ...(last.query === term ? last : {}), query: term, ...next }))
    // The campaign answers at once; the library list follows once it has loaded.
    void searchCampaign(term, options).then(({ groups }) => merge({ campaign: groups }))
    void searchLibraryNames(term, options).then(({ groups }) => merge({ library: groups }))
    return () => {
      live = false
    }
  }, [term, dm])

  useEffect(() => {
    setShortcut(/Mac|iPhone|iPad/u.test(navigator.platform) ? '⌘K' : 'Ctrl K')
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault()
        inputRef.current?.focus()
        inputRef.current?.select()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const current = found.query === term ? found : { query: term }
  const libraryPending = current.library === undefined
  const digest = digestSearch(term, current.campaign ?? [], current.library ?? [])
  const hasRecent = recent.queries.length + recent.opened.length > 0
  const showing = open && (term ? true : hasRecent)

  const rows: Row[] = term
    ? [
        ...[
          ...(digest.top ? [digest.top] : []),
          ...digest.sections.flatMap(({ hits }) => hits),
        ].map((hit): Row => ({ type: 'hit', href: hit.href, hit })),
        { type: 'all' },
      ]
    : [
        ...recent.queries.map(({ text }): Row => ({ type: 'query', text })),
        ...recent.opened.map(({ href }): Row => ({ type: 'hit', href })),
      ]

  // The results end above the bottom of the window, wherever the box sits on the page.
  useEffect(() => {
    if (!showing) return
    const fit = () => {
      const bottom = inputRef.current?.getBoundingClientRect().bottom ?? 0
      setPanelHeight(Math.max(200, window.innerHeight - bottom - BELOW))
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [showing])

  // Keep the row the arrow keys reached in view.
  useEffect(() => {
    panelRef.current
      ?.querySelector(`[data-row="${selectedIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [selectedIndex])

  const close = () => {
    onQueryChange('')
    setOpen(false)
    inputRef.current?.blur()
    onNavigate?.()
  }
  const opened = (hit?: SiteHit) => {
    if (term) rememberSearch(term, dm, hit)
    close()
  }
  const run = (row: Row) => {
    if (row.type === 'query') {
      onQueryChange(row.text)
      return
    }
    void navigate({ href: row.type === 'all' ? searchHref(term) : row.href })
    opened(row.type === 'hit' ? row.hit : undefined)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      onQueryChange('')
      setOpen(false)
      inputRef.current?.blur()
      return
    }
    if (!showing || !rows.length) return
    const count = rows.length
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setSelectedIndex((index) => (index + 1) % count)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setSelectedIndex((index) => (index <= 0 ? count - 1 : index - 1))
    } else if (event.key === 'Enter') {
      const row = rows[selectedIndex]
      if (!row) return
      event.preventDefault()
      // ⌘↵ skips the picked row and opens the full results.
      run(term && (event.metaKey || event.ctrlKey) ? { type: 'all' } : row)
    }
  }

  let rowIndex = -1
  /** The props that make an element one stop of the arrow keys. */
  const stop = () => {
    rowIndex += 1
    const index = rowIndex
    const selected = index === selectedIndex
    return {
      selected,
      props: {
        id: `${listId}-${index}`,
        'data-row': index,
        onMouseMove: () => setSelectedIndex(index),
        onMouseDown: keepFocus,
      } as const,
      className: selected ? 'bg-accent text-accent-foreground' : undefined,
    }
  }

  const hitRow = (hit: SiteHit) => {
    const { props, className: selectedClass } = stop()
    return (
      <li key={hit.id}>
        <SiteHitLink
          {...props}
          href={hit.href}
          onOpen={() => opened(hit)}
          className={cn('flex items-center gap-2.5 px-3 py-1.5 text-sm', selectedClass)}
        >
          <SiteHitThumb group={hit.group} picture={hit.picture} className="size-6" />
          <span className="min-w-0 flex-1 truncate">
            <span className="font-medium">
              <Highlighted text={hit.name} ranges={hit.matched.name} />
            </span>
            {hit.detail ? (
              <span className="text-muted-foreground ml-2 text-xs">
                <Highlighted text={hit.detail} ranges={hit.matched.detail} />
              </span>
            ) : null}
          </span>
          <SiteHitMeta when={hit.when} unmet={hit.unmet} />
        </SiteHitLink>
      </li>
    )
  }

  const topRow = (hit: SiteHit) => {
    const { props, selected, className: selectedClass } = stop()
    const group = siteGroup(hit.group)
    return (
      <SiteHitLink
        {...props}
        href={hit.href}
        onOpen={() => opened(hit)}
        className={cn('border-border flex items-center gap-3 border-b px-3 py-2.5', selectedClass)}
      >
        <SiteHitThumb group={hit.group} picture={hit.picture} className="size-11" />
        <span className="grid min-w-0 flex-1 gap-0.5">
          <span className="flex min-w-0 items-baseline gap-2">
            <span className="truncate font-semibold">
              <Highlighted text={hit.name} ranges={hit.matched.name} />
            </span>
            <span
              className={cn(
                'shrink-0 text-[11px] font-semibold tracking-wide uppercase',
                siteGroupVisual(hit.group).accentClassName,
              )}
            >
              {group.noun}
            </span>
          </span>
          {hit.detail ? (
            <span className="text-muted-foreground line-clamp-2 text-xs">
              <Highlighted text={hit.detail} ranges={hit.matched.detail} />
            </span>
          ) : null}
        </span>
        <SiteHitMeta when={hit.when} unmet={hit.unmet} />
        {selected ? (
          <CornerDownLeft aria-hidden className="text-muted-foreground size-4 shrink-0" />
        ) : null}
      </SiteHitLink>
    )
  }

  let panel: ReactNode = null
  if (showing && term) {
    panel = (
      <>
        {digest.top ? topRow(digest.top) : null}
        {digest.sections.map(({ group, hits, total }) => (
          <section key={group.key} aria-label={group.label}>
            <p className={heading}>
              <span>{group.label}</span>
              {total > hits.length + (digest.top?.group === group.key ? 1 : 0) ? (
                <SiteHitLink
                  href={searchHref(term, group.key)}
                  onOpen={() => opened()}
                  tabIndex={-1}
                  onMouseDown={keepFocus}
                  className="hover:text-foreground font-medium tracking-normal normal-case hover:underline"
                >
                  All {total.toLocaleString()}
                </SiteHitLink>
              ) : null}
            </p>
            <ul>{hits.map(hitRow)}</ul>
          </section>
        ))}
        {!digest.top && !libraryPending ? (
          <p className="text-muted-foreground px-3 py-4 text-sm">
            No names match “{term}”. The full search also reads library text.
          </p>
        ) : null}
        {libraryPending ? (
          <p className="text-muted-foreground px-3 py-2 text-xs">Searching the library…</p>
        ) : null}
        {digest.more.length ? (
          <p className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 px-3 pt-2.5 pb-2 text-xs">
            <span>Also in</span>
            {digest.more.map(({ group, total }) => (
              <SiteHitLink
                key={group.key}
                href={searchHref(term, group.key)}
                onOpen={() => opened()}
                tabIndex={-1}
                onMouseDown={keepFocus}
                className="hover:text-foreground hover:underline"
              >
                {group.label} {total.toLocaleString()}
              </SiteHitLink>
            ))}
          </p>
        ) : null}
        {seeAllRow()}
      </>
    )
  } else if (showing) {
    panel = (
      <>
        <p className={heading}>
          <span>Recent</span>
          <button
            type="button"
            tabIndex={-1}
            onMouseDown={keepFocus}
            className="hover:text-foreground font-medium tracking-normal normal-case hover:underline"
            onClick={forgetSearches}
          >
            Clear
          </button>
        </p>
        <ul className="pb-1.5">
          {recent.queries.map(({ text }) => {
            const { props, className: selectedClass } = stop()
            return (
              <li key={`q:${text}`}>
                <button
                  {...props}
                  type="button"
                  className={cn(
                    'flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-sm',
                    selectedClass,
                  )}
                  onClick={() => onQueryChange(text)}
                >
                  <span className="text-muted-foreground flex size-6 shrink-0 items-center justify-center">
                    <Clock3 aria-hidden className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1 truncate">{text}</span>
                </button>
              </li>
            )
          })}
          {recent.opened.map((hit) => {
            const { props, className: selectedClass } = stop()
            return (
              <li key={hit.id}>
                <SiteHitLink
                  {...props}
                  href={hit.href}
                  onOpen={close}
                  className={cn('flex items-center gap-2.5 px-3 py-1.5 text-sm', selectedClass)}
                >
                  <SiteHitThumb group={hit.group} picture={hit.picture} className="size-6" />
                  <span className="min-w-0 flex-1 truncate font-medium">{hit.name}</span>
                  <span className="text-muted-foreground shrink-0 text-xs">
                    {siteGroup(hit.group).noun}
                  </span>
                </SiteHitLink>
              </li>
            )
          })}
        </ul>
      </>
    )
  }

  function seeAllRow() {
    const { props, className: selectedClass } = stop()
    return (
      <SiteHitLink
        {...props}
        href={searchHref(term)}
        onOpen={() => opened()}
        className={cn(
          'border-border bg-card sticky bottom-0 z-10 flex items-center gap-2 border-t px-3 py-2 text-sm font-medium',
          selectedClass,
        )}
      >
        <span className="min-w-0 flex-1 truncate">
          {digest.total
            ? `See all ${digest.total.toLocaleString()} results`
            : 'Search library text'}
        </span>
        <span className="text-muted-foreground hidden items-center gap-2 text-[11px] font-normal sm:flex">
          <span>↑↓ move</span>
          <span>↵ open</span>
          <span>esc close</span>
        </span>
        <ArrowRight aria-hidden className="size-4 shrink-0" />
      </SiteHitLink>
    )
  }

  return (
    <div className={cn('relative', className)}>
      <SearchInput
        ref={inputRef}
        value={query}
        onChange={(event) => {
          onQueryChange(event.target.value)
          setOpen(true)
        }}
        onFocus={() => {
          setOpen(true)
          warmSiteSearch(dm)
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        placeholder="Search campaign and library"
        aria-label="Search the campaign and the library"
        aria-controls={showing ? listId : undefined}
        aria-activedescendant={
          showing && selectedIndex >= 0 ? `${listId}-${selectedIndex}` : undefined
        }
        autoComplete="off"
        className={cn('bg-card', inputClassName)}
      />
      {shortcut && !query ? (
        <kbd className="border-border text-muted-foreground pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 rounded border px-1.5 py-0.5 font-sans text-[11px] md:block">
          {shortcut}
        </kbd>
      ) : null}
      {showing ? (
        <div
          ref={panelRef}
          id={listId}
          style={{ maxHeight: panelHeight }}
          className={cn(
            'border-border bg-card absolute top-[calc(100%+0.25rem)] right-0 left-0 z-50 overflow-y-auto rounded-lg border text-left shadow-lg',
            panelClassName,
          )}
        >
          {panel}
        </div>
      ) : null}
    </div>
  )
}
