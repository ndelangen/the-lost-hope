import { ChevronDown, Search, TriangleAlert } from 'lucide-react'
import { useState } from 'react'

import type { PlayEffect } from '#/lib/play-prototype'
import {
  checkNotes,
  COMMON_CHECKS,
  searchChecks,
  type SheetCheck,
} from '#/lib/play-prototype-checks'
import { cn } from '#/lib/utils'

import { CheckRow, PassiveScores } from './checks-list'
import { PlayButton } from './controls'
import { Hint, RowList } from './layout'
import { TONE_TEXT } from './tones'

/**
 * Design option "What do I add?": a bar under your HP on every tab. It opens a search of your
 * skill checks right under it, the most-rolled ones first, with your passive scores.
 */
export function ChecksLookup({
  checks,
  effects,
  expanded,
  onToggle,
  open,
  onOpen,
}: {
  checks: readonly SheetCheck[]
  /** What is on you right now. */
  effects: readonly PlayEffect[]
  expanded: boolean
  onToggle: () => void
  /** The one row open right now, as the sheet names its panels. */
  open: string | undefined
  onOpen: (id: string) => void
}) {
  const [query, setQuery] = useState('')
  const [all, setAll] = useState(false)
  const found = searchChecks(checks, query)
  const shown = query.trim() || all ? found : found.slice(0, COMMON_CHECKS.length)
  const changing = [
    ...new Set(checks.flatMap((check) => checkNotes(effects, check).map((note) => note.from))),
  ]
  return (
    <>
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
        className={cn(
          'bg-card flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-2xl border-2 px-3 py-1 text-left',
          expanded && 'border-primary',
        )}
      >
        <Search aria-hidden className="text-muted-foreground size-5 shrink-0" />
        <b className="text-[15px]">What do I add?</b>
        <span className="text-muted-foreground min-w-0 flex-1 truncate text-[13px]">
          {changing.length ? (
            <span className={cn('font-bold', TONE_TEXT.cond)}>
              <TriangleAlert aria-hidden className="mr-1 inline size-3.5 align-[-2px]" />
              {changing.join(', ')}
            </span>
          ) : (
            'Skill checks'
          )}
        </span>
        <ChevronDown
          aria-hidden
          className={cn(
            'text-muted-foreground size-4 shrink-0 transition-transform',
            expanded && 'rotate-180',
          )}
        />
      </button>
      {expanded ? (
        <div className="bg-card border-primary grid gap-2 rounded-2xl border-2 p-2.5">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search a skill or an ability"
            aria-label="Search a skill or an ability"
            enterKeyHint="search"
            autoComplete="off"
            className="bg-muted placeholder:text-muted-foreground h-12 w-full rounded-xl px-3 text-base outline-none"
          />
          {shown.length ? (
            <RowList>
              {shown.map((check) => {
                const id = `lookup:${check.key}:info`
                return (
                  <CheckRow
                    key={check.key}
                    check={check}
                    effects={effects}
                    open={open === id}
                    onToggle={() => onOpen(id)}
                  />
                )
              })}
            </RowList>
          ) : (
            <Hint>No skill or ability starts with “{query.trim()}”.</Hint>
          )}
          {query.trim() ? null : (
            <PlayButton size="sm" block aria-expanded={all} onClick={() => setAll(!all)}>
              {all ? 'Show the most-rolled only' : `Show all ${checks.length} skills`}
            </PlayButton>
          )}
          <PassiveScores checks={checks} effects={effects} />
        </div>
      ) : null}
    </>
  )
}
