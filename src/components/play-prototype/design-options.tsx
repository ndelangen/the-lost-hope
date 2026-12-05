import { Check, Link2 } from 'lucide-react'
import { useState } from 'react'

import {
  DESIGN_QUESTIONS,
  designOptionsQuery,
  type DesignKey,
  type DesignOptions,
} from '#/lib/play-prototype-options'
import { cn } from '#/lib/utils'

import { BottomSheet } from './bottom-sheet'
import { PlayButton } from './controls'

/**
 * Prototype-only: the switcher between the design variants of the player sheet. One question per
 * block, one line per variant, and a link to the combination showing.
 */
export function DesignOptionsDrawer({
  options,
  onChoose,
  onClose,
}: {
  options: DesignOptions
  onChoose: (question: DesignKey, variant: string) => void
  onClose: () => void
}) {
  const [copied, setCopied] = useState(false)
  const link = `/play?${designOptionsQuery(options)}`
  const copy = () => {
    void navigator.clipboard
      ?.writeText(new URL(link, location.origin).href)
      .then(() => setCopied(true))
      .catch(() => setCopied(false))
  }
  return (
    <BottomSheet label="Design options" onClose={onClose} className="border-amber-400">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <h2 className="text-[17px] leading-tight font-extrabold">Design options</h2>
          <p className="text-muted-foreground text-[13px]">
            Prototype only. Pick one per question; the page behind changes at once.
          </p>
        </div>
        <PlayButton size="sm" variant="primary" onClick={onClose}>
          Done
        </PlayButton>
      </div>
      {DESIGN_QUESTIONS.map((question) => (
        <section key={question.key} className="grid gap-1.5">
          <h3 className="text-xs font-bold tracking-wider text-amber-600 uppercase dark:text-amber-400">
            {question.title}
          </h3>
          <p className="text-muted-foreground -mt-1 text-[13px]">{question.ask}</p>
          <div className="grid gap-1.5">
            {question.variants.map((variant, index) => {
              const on = options[question.key] === variant.key
              return (
                <button
                  key={variant.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setCopied(false)
                    onChoose(question.key, variant.key)
                  }}
                  className={cn(
                    'bg-card flex min-h-[56px] w-full cursor-pointer items-start gap-2.5 rounded-xl border-2 px-3 py-2 text-left',
                    on && 'border-amber-400 bg-amber-400/10',
                  )}
                >
                  <span
                    className={cn(
                      'border-input mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2',
                      on && 'border-amber-400 bg-amber-400 text-stone-900',
                    )}
                  >
                    <Check
                      aria-hidden
                      strokeWidth={3}
                      className={cn('size-4', !on && 'invisible')}
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <b className="block leading-tight">
                      {variant.label}
                      {index === 0 ? (
                        <span className="text-muted-foreground font-semibold"> · as built</span>
                      ) : null}
                    </b>
                    <small className="text-muted-foreground mt-0.5 block text-[13px] leading-snug">
                      {variant.description}
                    </small>
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      ))}
      <div className="flex items-center gap-2">
        <code className="bg-muted min-w-0 flex-1 rounded-xl px-2.5 py-2 text-xs break-all select-all">
          {link}
        </code>
        <PlayButton size="sm" onClick={copy}>
          <Link2 aria-hidden /> {copied ? 'Copied' : 'Copy link'}
        </PlayButton>
      </div>
    </BottomSheet>
  )
}
