import { Send, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { AGENT_REQUEST_ENDPOINT, type AgentRequest, type RequestScope } from '#/lib/agent-request'

import { ActionButton, IconButton } from './icon-button'

type Status =
  | { state: 'idle' }
  | { state: 'sending' }
  | { state: 'sent'; file: string }
  | { state: 'failed'; error: string }

/**
 * Dev only: a drawer where the DM writes what Claude should change and sends it with the fight's
 * state to the checkout, after seeing exactly what goes. A Claude session there picks it up.
 */
export function SendToClaudeSheet({
  open,
  onClose,
  selected,
  build,
}: {
  open: boolean
  onClose: () => void
  /** The combatant the DM has open, which the request can be limited to. */
  selected: { id: string; name: string } | undefined
  build: (scope: RequestScope, note: string) => AgentRequest
}) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [note, setNote] = useState('')
  const [onlySelected, setOnlySelected] = useState(true)
  const [status, setStatus] = useState<Status>({ state: 'idle' })
  useEffect(() => {
    if (open) headingRef.current?.focus()
  }, [open])
  if (!open) return null

  const scope: RequestScope =
    selected && onlySelected ? { about: 'combatant', id: selected.id } : { about: 'fight' }
  const preview = build(scope, note.trim() || '(your note)')
  const send = async () => {
    setStatus({ state: 'sending' })
    try {
      const response = await fetch(AGENT_REQUEST_ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(build(scope, note)),
      })
      const body = (await response.json()) as { saved?: string; error?: string }
      if (!response.ok || !body.saved) throw new Error(body.error ?? `HTTP ${response.status}`)
      setStatus({ state: 'sent', file: body.saved })
      setNote('')
    } catch (error) {
      setStatus({ state: 'failed', error: (error as Error).message })
    }
  }

  return (
    <aside
      aria-labelledby="send-to-claude-heading"
      className="border-border bg-background fixed inset-y-0 right-0 z-40 flex w-[min(30rem,100vw)] flex-col border-l-2 shadow-2xl md:w-[min(30rem,calc(100vw-17rem))]"
    >
      <header className="border-border flex items-center justify-between gap-3 border-b px-5 py-3">
        <h2
          id="send-to-claude-heading"
          ref={headingRef}
          tabIndex={-1}
          className="flex items-center gap-2 text-xl font-bold outline-none"
        >
          <Send aria-hidden className="size-6" /> Send to Claude
        </h2>
        <IconButton label="Close (Esc)" onClick={onClose}>
          <X aria-hidden />
        </IconButton>
      </header>
      <form
        className="grid content-start gap-4 overflow-y-auto px-5 py-4"
        onSubmit={(event) => {
          event.preventDefault()
          if (note.trim() && status.state !== 'sending') void send()
        }}
      >
        <label className="grid gap-1.5">
          <span className="font-semibold">What should change?</span>
          <textarea
            value={note}
            onChange={(event) => {
              setNote(event.target.value)
              if (status.state !== 'sending') setStatus({ state: 'idle' })
            }}
            rows={4}
            placeholder="Make Silas Wren's AC 17 for good."
            className="border-border bg-background rounded-lg border-2 px-3 py-2 text-base"
          />
        </label>
        {selected ? (
          <fieldset className="grid gap-1.5 border-0 p-0">
            <legend className="mb-1.5 font-semibold">Include</legend>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="about"
                checked={onlySelected}
                onChange={() => setOnlySelected(true)}
              />
              Only {selected.name}
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="about"
                checked={!onlySelected}
                onChange={() => setOnlySelected(false)}
              />
              The whole fight
            </label>
          </fieldset>
        ) : null}
        <ActionButton
          type="submit"
          size="lg"
          tone="primary"
          disabled={!note.trim() || status.state === 'sending'}
        >
          <Send aria-hidden /> {status.state === 'sending' ? 'Sending…' : 'Send'}
        </ActionButton>
        <output className="text-sm">
          {status.state === 'sent'
            ? `Saved as ${status.file}. Ask Claude to pick up your fight requests.`
            : status.state === 'failed'
              ? `Not sent: ${status.error}`
              : 'Stays on this computer: it is saved in the checkout, not on GitHub.'}
        </output>
        <details>
          <summary className="cursor-pointer font-semibold">What gets sent</summary>
          <pre className="bg-muted mt-2 overflow-x-auto rounded-lg p-3 text-xs">
            {JSON.stringify(preview, null, 2)}
          </pre>
        </details>
      </form>
    </aside>
  )
}
