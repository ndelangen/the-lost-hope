import { useId } from 'react'

import { Stack } from './layout'
import { Select } from './select'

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
    <Stack gap="xs" className="min-w-36 flex-1 sm:flex-none">
      <label htmlFor={id} className="text-sm font-medium">
        Sort by
      </label>
      <Select
        id={id}
        value={searching ? '' : value}
        disabled={searching}
        onChange={(event) => onChange(event.target.value as Value)}
        aria-describedby={describedBy}
        containerClassName="sm:w-64"
        className="disabled:opacity-70"
      >
        {searching ? <option value="">Best match</option> : null}
        {(Object.entries(options) as [Value, string][]).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </Select>
    </Stack>
  )
}
