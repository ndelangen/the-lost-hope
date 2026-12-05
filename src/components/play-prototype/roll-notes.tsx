import { TriangleAlert } from 'lucide-react'

import type { RollNote } from '#/lib/play-prototype-rolls'
import { cn } from '#/lib/utils'

import { useHelp } from './help'
import { TONE_TEXT } from './tones'

/**
 * What the things on you do to one roll, as amber lines: the short form always, and the whole
 * sentence while help is on.
 */
export function RollNotes({ notes }: { notes: readonly RollNote[] }) {
  const help = useHelp()
  if (!notes.length) return null
  return (
    <ul className="grid gap-1">
      {notes.map((note) => (
        <li
          key={`${note.from}:${note.short}`}
          className="rounded-[10px] border border-amber-400/50 bg-amber-400/10 px-2.5 py-1.5 text-sm"
        >
          <b className={cn('mr-1', TONE_TEXT.cond)}>
            <TriangleAlert aria-hidden className="mr-1 inline size-3.5 align-[-2px]" />
            {note.short} · {note.from}
          </b>
          {help ? note.why : null}
        </li>
      ))}
    </ul>
  )
}
