import { Link } from '@tanstack/react-router'
import { Sparkles } from 'lucide-react'

import { Highlighted } from '#/components/search/highlighted'
import { queryRanges } from '#/components/search/query-ranges'
import {
  ListFilter,
  ListFind,
  ListSort,
  ListStatus,
  ListToolbar,
} from '#/components/ui/list-toolbar'
import { LoadMore } from '#/components/ui/load-more'
import { SPELL_SCHOOLS } from '#/definitions/library'
import { publicationOf } from '#/lib/library-publications'
import {
  browseSpells,
  SPELL_SORTS,
  spellFacets,
  spellLevelLabel,
  type SpellFilters,
} from '#/lib/library-spells'

const resultsPerPage = 60

const LEVELS = ['Cantrip', '1', '2', '3', '4', '5', '6', '7', '8', '9']

/** Every spell the library holds, searchable and filtered by level, school, class and book. */
export function SpellBrowse({
  filters,
  page,
  dm,
  onChange,
}: {
  filters: SpellFilters
  page?: number
  dm?: true
  onChange: (filters: SpellFilters, page?: number) => void
}) {
  const results = browseSpells(filters)
  const { classes, books } = spellFacets()
  const pageCount = Math.max(1, Math.ceil(results.length / resultsPerPage))
  const currentPage = Math.min(page ?? 1, pageCount)
  // The list grows as the reader scrolls: it shows the first `page` pages of spells.
  const shown = results.slice(0, currentPage * resultsPerPage)

  return (
    <div className="grid min-w-0 gap-5">
      <header className="flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="flex items-center gap-3 text-3xl font-bold">
          <Sparkles aria-hidden="true" className="text-muted-foreground size-7" />
          Spells
        </h1>
        <Link to="/library" search={{ dm }} className="text-sm underline">
          Back to the library
        </Link>
      </header>
      <ListToolbar>
        <ListFind
          label="Find in spells"
          value={filters.q ?? ''}
          debounce={150}
          onChange={(text) => onChange({ ...filters, q: text.trim() || undefined })}
        />
        <ListFilter
          label="Level"
          all="Any level"
          value={filters.level?.toString()}
          options={LEVELS.map((label, level) => ({ value: String(level), label }))}
          onChange={(level) => onChange({ ...filters, level: level ? Number(level) : undefined })}
        />
        <ListFilter
          label="School"
          all="Any school"
          value={filters.school}
          options={SPELL_SCHOOLS.map((school) => ({
            value: school,
            label: school.charAt(0).toUpperCase() + school.slice(1),
          }))}
          onChange={(school) => onChange({ ...filters, school })}
        />
        <ListFilter
          label="Class"
          all="Any class"
          value={filters.spellClass}
          options={classes}
          onChange={(spellClass) => onChange({ ...filters, spellClass })}
        />
        <ListFilter
          label="Book"
          all="Any book"
          wide
          value={filters.book}
          options={books.map((key) => ({
            value: key,
            label: publicationOf({ ref: 'publication', key }).name,
          }))}
          onChange={(book) => onChange({ ...filters, book })}
        />
        <ListSort
          value={filters.sort ?? 'level'}
          options={SPELL_SORTS}
          searching={Boolean(filters.q)}
          onChange={(sort) => onChange({ ...filters, sort: sort === 'name' ? 'name' : undefined })}
        />
      </ListToolbar>
      <ListStatus>
        {results.length.toLocaleString()} {results.length === 1 ? 'spell' : 'spells'}
        {filters.q ? ', best match first' : ''}
        {shown.length < results.length && ` · showing ${shown.length.toLocaleString()}`}
      </ListStatus>
      {!results.length && <p>Try another search or filter.</p>}
      <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map(({ key, spell }) => (
          <li key={key}>
            <Link
              to="/library/spells/$key"
              params={{ key }}
              search={{ dm }}
              className="border-border bg-card hover:border-primary grid gap-0.5 rounded-lg border p-3"
            >
              <span className={filters.q ? 'font-normal' : 'font-semibold'}>
                <Highlighted text={spell.name} ranges={queryRanges(spell.name, filters.q ?? '')} />
              </span>
              <span className="text-muted-foreground text-xs">
                {spellLevelLabel(spell)} · {publicationOf(spell.publication).name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {currentPage < pageCount && (
        <LoadMore
          label="Show more"
          shown={shown.length}
          onMore={() => onChange(filters, currentPage + 1)}
        />
      )}
      <p className="text-muted-foreground text-xs">
        Spell text is used under each book’s open license; see{' '}
        <Link to="/library/licenses" className="underline">
          licenses and notices
        </Link>
        .
      </p>
    </div>
  )
}
