import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

import { useHelp } from './help'

/**
 * Rule words explained in place: tapping a dotted word opens its explanation right under the
 * line it is in, in the player's own numbers. One explanation is open at a time.
 */
type Terms = {
  texts: Readonly<Record<string, string>>
  open: string | undefined
  toggle: (id: string) => void
}

const TermsContext = createContext<Terms>({ texts: {}, open: undefined, toggle: () => undefined })

export function TermsProvider({
  texts,
  children,
}: {
  texts: Readonly<Record<string, string>>
  children: ReactNode
}) {
  const [open, setOpen] = useState<string>()
  const value = useMemo(
    () => ({
      texts,
      open,
      toggle: (id: string) => setOpen((current) => (current === id ? undefined : id)),
    }),
    [texts, open],
  )
  return <TermsContext value={value}>{children}</TermsContext>
}

/**
 * A rule word. `at` names the place its explanation opens: the matching `TermNote`. With help
 * off it is plain text.
 */
export function Term({ at, term, children }: { at: string; term: string; children: ReactNode }) {
  const { open, toggle } = useContext(TermsContext)
  const id = `${at}:${term}`
  if (!useHelp()) return <>{children}</>
  return (
    <button
      type="button"
      aria-expanded={open === id}
      onClick={() => toggle(id)}
      className="inline cursor-help border-b-[1.5px] border-dotted border-current py-0.5 font-[inherit] tracking-[inherit] text-inherit [text-transform:inherit]"
      style={{ textTransform: 'inherit' }}
    >
      {children}
    </button>
  )
}

/** Where the explanation of a `Term` with the same `at` shows. */
export function TermNote({ at }: { at: string }) {
  const { open, texts } = useContext(TermsContext)
  if (!useHelp()) return null
  if (!open?.startsWith(`${at}:`)) return null
  const text = texts[open.slice(at.length + 1)]
  if (!text) return null
  return (
    <p className="bg-muted text-foreground border-primary rounded-[10px] border-l-[3px] px-2.5 py-2 text-sm font-normal tracking-normal normal-case">
      {text}
    </p>
  )
}
