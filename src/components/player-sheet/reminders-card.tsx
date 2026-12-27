import { BellRing, X } from 'lucide-react'
import type { ReactNode } from 'react'

import { PLAY_TRIGGERS, type PlayReminder, type PlayTrigger } from '#/lib/player-sheet-reminders'
import { cn } from '#/lib/utils'

import { PlayButton } from './controls'
import { ENTER } from './motion'
import { TONE_TEXT } from './tones'

/**
 * What wants remembering at the moment that just happened ("You took damage"), one line per
 * thing that asked, each dismissed by itself or all at once.
 */
export function RemindersCard({
  trigger,
  reminders,
  action,
  onDismiss,
  onClose,
}: {
  trigger: PlayTrigger
  reminders: readonly PlayReminder[]
  /** The button a reminder offers, such as ending the effect it is about. */
  action?: (reminder: PlayReminder) => ReactNode
  onDismiss: (id: string) => void
  onClose: () => void
}) {
  return (
    <section
      aria-live="polite"
      aria-label="Reminders"
      ref={ENTER.card}
      className="grid gap-2 rounded-2xl border-2 border-amber-400 bg-amber-400/10 p-3 md:col-span-2"
    >
      <div className="flex items-center gap-2">
        <BellRing aria-hidden className={cn('size-5 shrink-0', TONE_TEXT.cond)} />
        <h2 className="min-w-0 flex-1 text-[15px] leading-tight font-extrabold">
          {PLAY_TRIGGERS[trigger]}: remember
        </h2>
        <PlayButton size="sm" variant="plain" onClick={onClose}>
          Got it
        </PlayButton>
      </div>
      <ul className="grid gap-1.5">
        {reminders.map((reminder) => (
          <li
            key={reminder.id}
            className="bg-background/70 flex items-start gap-2 rounded-xl border py-1.5 pr-1 pl-2.5 text-sm"
          >
            <span className="min-w-0 flex-1 py-1">
              <b>{reminder.from}.</b> {reminder.text}
              {action?.(reminder)}
            </span>
            <button
              type="button"
              aria-label={`Dismiss the reminder from ${reminder.from}`}
              onClick={() => onDismiss(reminder.id)}
              className="text-muted-foreground grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg"
            >
              <X aria-hidden className="size-4" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
