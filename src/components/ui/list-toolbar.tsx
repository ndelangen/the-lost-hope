import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

import { cn } from '#/lib/utils'

import { SearchInput } from './search-input'
import { Select } from './select'

/**
 * The controls above every list, in one look: a Find box that narrows as you type, labelled
 * filter menus, the "Sort by" menu, and a line saying what the list shows.
 */
export function ListToolbar({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <search className={cn('flex flex-wrap items-end gap-x-3 gap-y-2', className)}>
      {children}
    </search>
  )
}

const field = 'grid min-w-36 flex-1 gap-1 sm:flex-none'
const fieldLabel = 'text-muted-foreground text-xs font-medium'

/**
 * The box that narrows a list as you type. With `debounce`, a list that is costly to narrow hears
 * of a change only once typing pauses, or at once on Enter.
 */
export function ListFind({
  label,
  placeholder = `${label}…`,
  value,
  onChange,
  debounce = 0,
  describedBy,
}: {
  /** Its accessible name: "Find in NPCs". */
  label: string
  placeholder?: string
  value: string
  onChange: (value: string) => void
  /** Milliseconds typing must pause before `onChange` hears of it. */
  debounce?: number
  describedBy?: string
}) {
  const [text, setText] = useState(value)
  const sent = useRef(value)
  const change = useRef(onChange)
  change.current = onChange
  const timer = useRef<number>(undefined)

  // The list's own value wins when it changes from elsewhere, such as a cleared search.
  useEffect(() => {
    if (value.trim() === sent.current.trim()) return
    sent.current = value
    setText(value)
  }, [value])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const send = (next: string) => {
    window.clearTimeout(timer.current)
    if (next === sent.current) return
    sent.current = next
    change.current(next)
  }

  return (
    <SearchInput
      value={text}
      onChange={(event) => {
        const next = event.target.value
        setText(next)
        window.clearTimeout(timer.current)
        if (debounce) timer.current = window.setTimeout(() => send(next), debounce)
        else send(next)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') send(text)
      }}
      placeholder={placeholder}
      aria-label={label}
      aria-describedby={describedBy}
      autoComplete="off"
      maxLength={200}
      className="bg-card h-10"
      containerClassName="min-w-full flex-1 sm:max-w-sm sm:min-w-48"
    />
  )
}

type Option = string | { value: string; label: string }

/** A labelled menu that narrows a list to one value, or to all of them. */
export function ListFilter({
  label,
  all,
  value,
  options,
  onChange,
  wide = false,
}: {
  label: string
  /** The choice that narrows nothing: "Any level". */
  all: string
  value?: string
  options: readonly Option[]
  onChange: (value: string | undefined) => void
  wide?: boolean
}) {
  const id = useId()
  const choices = options.map((option) =>
    typeof option === 'string' ? { value: option, label: option } : option,
  )
  return (
    <div className={field}>
      <label htmlFor={id} className={fieldLabel}>
        {label}
      </label>
      <Select
        id={id}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value || undefined)}
        containerClassName={wide ? 'sm:w-56' : 'sm:w-40'}
        className={cn('bg-card', value ? 'border-primary' : 'font-normal')}
      >
        <option value="">{all}</option>
        {/* A value from the address that the list no longer offers still shows as chosen. */}
        {value && !choices.some((choice) => choice.value === value) ? (
          <option value={value}>{value}</option>
        ) : null}
        {choices.map((choice) => (
          <option key={choice.value} value={choice.value}>
            {choice.label}
          </option>
        ))}
      </Select>
    </div>
  )
}

/**
 * The "Sort by" menu. While a search is active the list shows its best matches first, so the
 * menu says so and waits until the search is cleared.
 */
export function ListSort<Value extends string>({
  value,
  options,
  onChange,
  searching = false,
  describedBy,
}: {
  value: Value
  options: Readonly<Record<Value, string>>
  onChange: (value: Value) => void
  searching?: boolean
  describedBy?: string
}) {
  const id = useId()
  return (
    <div className={field}>
      <label htmlFor={id} className={fieldLabel}>
        Sort by
      </label>
      <Select
        id={id}
        value={searching ? '' : value}
        disabled={searching}
        onChange={(event) => onChange(event.target.value as Value)}
        aria-describedby={describedBy}
        containerClassName="sm:w-48"
        className="bg-card font-normal disabled:opacity-70"
      >
        {searching ? <option value="">Best match</option> : null}
        {(Object.entries(options) as [Value, string][]).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </Select>
    </div>
  )
}

/** The line under the controls: how many entries the list shows, and in what order. */
export function ListStatus({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <output id={id} className="text-muted-foreground block text-sm">
      {children}
    </output>
  )
}
