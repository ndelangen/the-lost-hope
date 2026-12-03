import { useState } from 'react'

import { cn } from '#/lib/utils'

/**
 * An enemy's letter, which the DM can retype. A letter another creature already carries is
 * refused, with the reason shown beside the field.
 */
export function LetterControl({
  name,
  letter,
  problem,
  onCommit,
}: {
  name: string
  letter: string
  /** Why a typed letter can't be used, or nothing when it can. */
  problem: (typed: string) => string | undefined
  onCommit: (letter: string) => void
}) {
  const [draft, setDraft] = useState<string>()
  const typed = draft?.trim().toUpperCase()
  const error = typed !== undefined && typed !== letter ? problem(typed) : undefined
  const commit = () => {
    if (typed !== undefined && typed !== letter && !error) onCommit(typed)
    setDraft(undefined)
  }
  return (
    <span className="relative inline-flex items-center">
      <input
        aria-label={`Letter of ${name} on the player screen`}
        aria-invalid={error ? true : undefined}
        title="This enemy's letter on the player screen. Type to change it."
        maxLength={2}
        value={draft ?? letter}
        onChange={(event) => setDraft(event.currentTarget.value)}
        onFocus={(event) => event.currentTarget.select()}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
          if (event.key === 'Escape') {
            setDraft(undefined)
            event.currentTarget.blur()
          }
        }}
        className={cn(
          'h-8 w-10 rounded-md bg-red-600 text-center text-lg font-bold text-white uppercase outline-none focus:ring-2 focus:ring-offset-1',
          error ? 'focus:ring-amber-500' : 'focus:ring-red-400',
        )}
      />
      {error ? (
        <span
          role="alert"
          className="absolute top-full left-0 z-10 mt-1 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-amber-900 shadow dark:bg-amber-900 dark:text-amber-100"
        >
          {error}
        </span>
      ) : null}
    </span>
  )
}
