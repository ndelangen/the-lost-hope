import { Link } from '@tanstack/react-router'
import { Sparkles } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { ListSort } from '#/components/ui/list-sort'
import { LoadMore } from '#/components/ui/load-more'
import { SearchInput } from '#/components/ui/search-input'
import { Select } from '#/components/ui/select'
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
  const select = (name: keyof SpellFilters, value: string) =>
    onChange({
      ...filters,
      [name]: value === '' ? undefined : name === 'level' ? Number(value) : value,
    })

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
      <search>
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            const query = new FormData(event.currentTarget).get('q')
            onChange({
              ...filters,
              q: typeof query === 'string' ? query.trim() || undefined : undefined,
            })
          }}
        >
          <div className="grid min-w-48 flex-1 gap-1.5">
            <label htmlFor="spell-query" className="text-sm font-medium">
              Search spells
            </label>
            <SearchInput
              id="spell-query"
              key={filters.q ?? ''}
              name="q"
              defaultValue={filters.q ?? ''}
              className="h-10"
            />
          </div>
          <Button type="submit">Search</Button>
          <label className="grid min-w-36 flex-1 gap-1.5 text-sm font-medium sm:flex-none">
            Level
            <Select
              containerClassName="sm:w-44"
              value={filters.level ?? ''}
              onChange={(event) => select('level', event.target.value)}
            >
              <option value="">Any level</option>
              {LEVELS.map((label, level) => (
                <option key={label} value={level}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
          <label className="grid min-w-36 flex-1 gap-1.5 text-sm font-medium sm:flex-none">
            School
            <Select
              containerClassName="sm:w-44"
              value={filters.school ?? ''}
              onChange={(event) => select('school', event.target.value)}
            >
              <option value="">Any school</option>
              {SPELL_SCHOOLS.map((school) => (
                <option key={school} value={school}>
                  {school.charAt(0).toUpperCase() + school.slice(1)}
                </option>
              ))}
            </Select>
          </label>
          <label className="grid min-w-36 flex-1 gap-1.5 text-sm font-medium sm:flex-none">
            Class
            <Select
              containerClassName="sm:w-44"
              value={filters.spellClass ?? ''}
              onChange={(event) => select('spellClass', event.target.value)}
            >
              <option value="">Any class</option>
              {classes.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </Select>
          </label>
          <label className="grid min-w-36 flex-1 gap-1.5 text-sm font-medium sm:flex-none">
            Book
            <Select
              containerClassName="sm:w-56"
              value={filters.book ?? ''}
              onChange={(event) => select('book', event.target.value)}
            >
              <option value="">Any book</option>
              {books.map((key) => (
                <option key={key} value={key}>
                  {publicationOf({ ref: 'publication', key }).name}
                </option>
              ))}
            </Select>
          </label>
          <ListSort
            value={filters.sort ?? 'level'}
            options={SPELL_SORTS}
            searching={Boolean(filters.q)}
            onChange={(sort) =>
              onChange({ ...filters, sort: sort === 'name' ? 'name' : undefined })
            }
          />
        </form>
      </search>
      <output className="text-muted-foreground text-sm">
        {results.length.toLocaleString()} {results.length === 1 ? 'spell' : 'spells'}
        {shown.length < results.length && ` · showing ${shown.length.toLocaleString()}`}
      </output>
      <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map(({ key, spell }) => (
          <li key={key}>
            <Link
              to="/library/spells/$key"
              params={{ key }}
              search={{ dm }}
              className="border-border bg-card hover:border-primary grid gap-0.5 rounded-lg border p-3"
            >
              <span className="font-semibold">{spell.name}</span>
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
