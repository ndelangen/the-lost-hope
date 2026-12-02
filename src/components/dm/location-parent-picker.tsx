import { FolderInput, Search, X } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'

import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { useHoldReloadWhile } from '#/lib/dev-reload-guard'
import { LocationIcon } from '#/lib/location-icons'
import { filterParentOptions, type ParentOption } from '#/lib/location-parent-options'
import { cn } from '#/lib/utils'

/**
 * A searchable list of every place a location could move into, each shown with where it is
 * (World › Reve › Badesh), driven by typing and the arrow keys. Picking one hands it to `onPick`.
 */
export function LocationParentPicker({
  name,
  currentKey,
  options,
  onPick,
}: {
  name: string
  currentKey: string | undefined
  options: readonly ParentOption[]
  onPick: (option: ParentOption) => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [status, setStatus] = useState<string>()
  const [saving, setSaving] = useState(false)
  const field = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const listId = useId()
  useHoldReloadWhile(open)

  const matches = useMemo(() => filterParentOptions(options, query), [options, query])

  useEffect(() => {
    if (open) field.current?.focus()
  }, [open])
  useEffect(() => setActive(0), [query])
  useEffect(() => {
    list.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const close = () => {
    setOpen(false)
    setQuery('')
  }
  const pick = async (option: ParentOption | undefined) => {
    if (!option || saving) return
    if (option.key === currentKey) return close()
    setSaving(true)
    setStatus(`Moving ${name} into ${option.name}…`)
    try {
      await onPick(option)
      setStatus(`Moved into ${option.name}.`)
      close()
    } catch (failure) {
      setStatus(`Not moved: ${(failure as Error).message}`)
    } finally {
      setSaving(false)
    }
  }
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((index) => Math.min(index + 1, matches.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      void pick(matches[active])
    } else if (event.key === 'Escape') {
      event.preventDefault()
      close()
    }
  }

  if (!open) {
    return (
      <span className="inline-flex flex-wrap items-center gap-2">
        <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
          <FolderInput className="size-3.5" aria-hidden /> Change parent
        </Button>
        {status ? <output className="text-muted-foreground text-xs">{status}</output> : null}
      </span>
    )
  }

  return (
    <div className="border-border bg-background order-last grid w-full max-w-xl basis-full gap-2 rounded-lg border p-3 shadow-md">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2"
            aria-hidden
          />
          <Input
            ref={field}
            aria-controls={listId}
            aria-label={`Search for the place ${name} is in`}
            placeholder="Search places, e.g. reve inn"
            className="pl-8"
            value={query}
            disabled={saving}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onKeyDown}
          />
        </div>
        <Button variant="ghost" size="sm" onClick={close} aria-label="Cancel">
          <X className="size-4" aria-hidden />
        </Button>
      </div>
      <ul ref={list} id={listId} aria-label="Places" className="grid max-h-80 overflow-y-auto">
        {matches.length === 0 ? (
          <li className="text-muted-foreground px-2 py-3 text-sm">No place matches “{query}”.</li>
        ) : (
          matches.map((option, index) => (
            <li key={option.key}>
              <button
                type="button"
                data-index={index}
                aria-current={index === active ? 'true' : undefined}
                className={cn(
                  'flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm',
                  index === active && 'bg-accent',
                )}
                onMouseMove={() => setActive(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => void pick(option)}
              >
                <LocationIcon icon={option.icon} className="text-primary size-4 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    {option.name}
                    {option.key === currentKey ? (
                      <span className="text-muted-foreground font-normal"> · current</span>
                    ) : null}
                  </span>
                  {option.path.length > 0 ? (
                    <span className="text-muted-foreground block truncate text-xs">
                      {option.path.join(' › ')}
                    </span>
                  ) : null}
                </span>
              </button>
            </li>
          ))
        )}
      </ul>
      <p className="text-muted-foreground text-xs">
        {status ??
          `${matches.length} of ${options.length} places. ↑ ↓ to choose, Enter to move ${name} there, Esc to cancel.`}
      </p>
    </div>
  )
}
