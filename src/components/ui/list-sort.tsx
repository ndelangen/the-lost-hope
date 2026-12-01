import { useId } from 'react'

import { Stack } from './layout'

/**
 * The "Sort by" menu every list shares. While a search is active the list shows its best matches
 * first, so the menu says so and waits until the search is cleared.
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
    <Stack gap="xs" className="shrink-0">
      <label htmlFor={id} className="text-sm font-medium">
        Sort by
      </label>
      <select
        id={id}
        value={searching ? '' : value}
        disabled={searching}
        onChange={(event) => onChange(event.target.value as Value)}
        aria-describedby={describedBy}
        className="border-input bg-background focus-visible:ring-ring min-h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 disabled:opacity-70 sm:w-56"
      >
        {searching ? <option value="">Best match</option> : null}
        {(Object.entries(options) as [Value, string][]).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </select>
    </Stack>
  )
}
