import { useNavigate } from '@tanstack/react-router'
import { EyeOff } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { useDmMode } from '#/components/dm-mode'
import { SiteHitPill } from '#/components/search/site-hit-pill'
import { SearchInput } from '#/components/ui/search-input'
import {
  searchCampaign,
  searchLibraryNames,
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

const PLACEHOLDERS = [
  'Search events…',
  'Search NPCs…',
  'Search places…',
  'Search creatures…',
  'Search spells…',
  'Search items…',
] as const

/** Hits shown per group in the dropdown; "See all results" opens the rest. */
const PER_GROUP = 4

type Found = { query: string; campaign?: SiteGroupResult[]; library?: SiteGroupResult[] }

/** Lists the dropdown's rows in keyboard order: each group's hits, then "See all results". */
function rowsOf(found: Found) {
  return [...(found.campaign ?? []), ...(found.library ?? [])].flatMap(({ hits }) => hits)
}

/**
 * The header search (⌘K): campaign records first, then the library, ranked and forgiving typos.
 * In DM mode it also finds DM-only records, scenes and arcs.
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
  const inputRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [panelHeight, setPanelHeight] = useState<number>()
  const [open, setOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [placeholderIndex, setPlaceholderIndex] = useState(0)
  const [found, setFound] = useState<Found>({ query: '' })

  const term = query.trim()
  useEffect(() => {
    setSelectedIndex(0)
    if (!term) return
    let live = true
    const options = { dm, perGroup: PER_GROUP }
    // The campaign answers at once; the library list follows once it has loaded.
    void searchCampaign(term, options).then(({ groups }) => {
      if (live)
        setFound((last) => ({
          ...(last.query === term ? last : {}),
          query: term,
          campaign: groups,
        }))
    })
    void searchLibraryNames(term, options).then(({ groups }) => {
      if (live)
        setFound((last) => ({ ...(last.query === term ? last : {}), query: term, library: groups }))
    })
    return () => {
      live = false
    }
  }, [term, dm])

  useEffect(() => {
    const interval = window.setInterval(() => {
      setPlaceholderIndex((index) => (index + 1) % PLACEHOLDERS.length)
    }, 2200)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault()
        inputRef.current?.focus()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const showing = open && Boolean(term)
  // The results end above the bottom of the window, wherever the box sits on the page.
  useEffect(() => {
    if (!showing) return
    const fit = () => {
      const bottom = inputRef.current?.getBoundingClientRect().bottom ?? 0
      setPanelHeight(
        Math.max(160, Math.min(window.innerHeight * 0.7, window.innerHeight - bottom - 16)),
      )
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

  const current = found.query === term ? found : { query: term }
  const rows = rowsOf(current)
  const groups = [...(current.campaign ?? []), ...(current.library ?? [])]
  const total = groups.reduce((sum, group) => sum + group.total, 0)
  const libraryPending = current.library === undefined

  const close = () => {
    onQueryChange('')
    setOpen(false)
    onNavigate?.()
  }
  const go = (href: string) => {
    void navigate({ href })
    close()
  }
  const seeAll = () => go(`/search?${new URLSearchParams({ q: term }).toString()}`)

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      onQueryChange('')
      setOpen(false)
      inputRef.current?.blur()
      return
    }
    if (!open || !term) return
    // The last row is "See all results".
    const count = rows.length + 1
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setSelectedIndex((index) => (index + 1) % count)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setSelectedIndex((index) => (index - 1 + count) % count)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const selected = rows[selectedIndex]
      if (selected) go(selected.href)
      else seeAll()
    }
  }

  let rowIndex = -1
  const hitRow = (hit: SiteHit) => {
    rowIndex += 1
    const index = rowIndex
    return (
      <li key={hit.id}>
        <button
          type="button"
          data-row={index}
          aria-label={`Open ${hit.name}`}
          className={cn(
            'w-full scroll-mt-8 px-3 py-2 text-left text-sm transition-colors',
            index === selectedIndex ? 'bg-accent text-accent-foreground' : 'hover:bg-muted',
          )}
          onMouseDown={(event) => event.preventDefault()}
          onMouseEnter={() => setSelectedIndex(index)}
          onClick={() => go(hit.href)}
        >
          <span className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-1.5">
              {hit.unmet ? (
                <EyeOff
                  aria-label="Not met yet"
                  className="text-muted-foreground size-3.5 shrink-0"
                />
              ) : null}
              <span className="min-w-0 truncate">{hit.name}</span>
            </span>
            <SiteHitPill group={hit.group} />
          </span>
          {hit.detail ? (
            <span className="text-muted-foreground block truncate text-xs">{hit.detail}</span>
          ) : null}
        </button>
      </li>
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
        onBlur={() => {
          window.setTimeout(() => setOpen(false), 150)
        }}
        onKeyDown={handleKeyDown}
        placeholder={PLACEHOLDERS[placeholderIndex]}
        aria-label="Search the campaign and the library"
        className={cn('bg-card', inputClassName)}
      />
      {showing ? (
        <div
          ref={panelRef}
          style={{ maxHeight: panelHeight }}
          className={cn(
            'border-border bg-card absolute top-[calc(100%+0.25rem)] right-0 left-0 z-50 max-h-[70vh] overflow-y-auto rounded-lg border shadow-lg',
            panelClassName,
          )}
        >
          {groups.map(({ group, hits, total: inGroup }) => (
            <div key={group.key}>
              <p className="text-muted-foreground bg-muted sticky top-0 z-10 flex justify-between px-3 py-1.5 text-[11px] font-semibold tracking-wide uppercase">
                <span>{group.label}</span>
                {inGroup > hits.length ? <span>{inGroup}</span> : null}
              </p>
              <ul>{hits.map(hitRow)}</ul>
            </div>
          ))}
          {!groups.length && !libraryPending ? (
            <p className="text-muted-foreground px-3 py-4 text-sm">No results for "{term}"</p>
          ) : null}
          {libraryPending ? (
            <p className="text-muted-foreground px-3 py-2 text-xs">Searching the library…</p>
          ) : null}
          <button
            type="button"
            data-row={rows.length}
            className={cn(
              'border-border bg-card sticky bottom-0 z-10 w-full border-t px-3 py-2 text-left text-sm font-medium transition-colors',
              selectedIndex === rows.length ? 'bg-accent text-accent-foreground' : 'hover:bg-muted',
            )}
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => setSelectedIndex(rows.length)}
            onClick={seeAll}
          >
            See all results{total ? ` (${total.toLocaleString()})` : ''}, including library text
          </button>
        </div>
      ) : null}
    </div>
  )
}
