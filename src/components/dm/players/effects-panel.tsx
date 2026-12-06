import { Eye, EyeOff, X } from 'lucide-react'
import { useState } from 'react'

import { Button } from '#/components/ui/button'
import { Select } from '#/components/ui/select'
import type { DmEffect } from '#/lib/dm-party'
import { cn } from '#/lib/utils'

type Choices = readonly {
  label: string
  options: readonly { value: string; name: string }[]
}[]

/**
 * What is on one PC, for the DM to reveal, hide or end, and a picker to put a condition or a
 * campaign effect on them, shown or hidden from the player.
 */
export function PcEffectsPanel({
  name,
  effects,
  choices,
  onAdd,
  onHide,
  onEnd,
}: {
  name: string
  effects: readonly DmEffect[]
  choices: Choices
  onAdd: (choice: string, hidden: boolean) => void
  onHide: (id: string, hidden: boolean) => void
  onEnd: (id: string) => void
}) {
  const [choice, setChoice] = useState('')
  const [hidden, setHidden] = useState(false)
  return (
    <div className="grid gap-3 @2xl:grid-cols-2 @2xl:gap-6">
      <div className="grid content-start gap-1.5">
        <h4 className="text-sm font-semibold">On {name}</h4>
        {effects.length ? (
          <ul className="divide-border grid divide-y">
            {effects.map((effect) => (
              <li key={effect.id} className="flex flex-wrap items-center gap-x-2 py-1.5 text-sm">
                <span className="min-w-0 flex-1">
                  <b className="font-semibold">{effect.name}</b>{' '}
                  <span className="text-muted-foreground text-xs">{effect.detail}</span>
                  <span
                    className={cn(
                      'block text-xs',
                      effect.hidden ? 'font-semibold' : 'text-muted-foreground',
                    )}
                  >
                    {effect.hidden ? 'Hidden: the player can’t see it' : 'The player sees it'}
                  </span>
                </span>
                <Button size="sm" onClick={() => onHide(effect.id, !effect.hidden)}>
                  {effect.hidden ? (
                    <Eye aria-hidden className="size-4" />
                  ) : (
                    <EyeOff aria-hidden className="size-4" />
                  )}
                  {effect.hidden ? 'Reveal' : 'Hide'}
                  <span className="sr-only"> {effect.name}</span>
                </Button>
                <Button size="sm" variant="danger" onClick={() => onEnd(effect.id)}>
                  <X aria-hidden className="size-4" /> End
                  <span className="sr-only"> {effect.name}</span>
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-sm">Nothing is on them.</p>
        )}
      </div>
      <form
        className="grid content-start gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          if (!choice) return
          onAdd(choice, hidden)
          setChoice('')
          setHidden(false)
        }}
      >
        <h4 className="text-sm font-semibold">Put an effect on {name}</h4>
        <Select
          aria-label={`Effect to put on ${name}`}
          value={choice}
          onChange={(event) => setChoice(event.target.value)}
          className="h-9"
        >
          <option value="">Pick a condition or effect…</option>
          {choices.map((group) => (
            <optgroup key={group.label} label={group.label}>
              {group.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.name}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex cursor-pointer items-center gap-1.5 text-sm">
            <input
              type="checkbox"
              checked={hidden}
              onChange={(event) => setHidden(event.target.checked)}
            />
            Hidden from the player
          </label>
          <Button size="sm" variant="primary" type="submit" disabled={!choice}>
            {hidden ? 'Add hidden' : 'Add'}
          </Button>
        </div>
      </form>
    </div>
  )
}
