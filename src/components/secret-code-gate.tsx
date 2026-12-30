import { Lock } from 'lucide-react'
import { Component, useEffect, useState, type ReactNode } from 'react'

import { useDeviceStore } from '#/components/player-sheet/use-device-store'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { checkTableCode, codeInHash } from '#/lib/table-code'

import { WRONG_TABLE_CODE } from '../../convex/tableCode'

/**
 * Shows its children only on a device that has the table's secret code, and asks for it otherwise.
 * The live store says whether a code is right, and refuses every read and change without it. The
 * device remembers it, next to the player's pick, until the DM changes the code.
 */
export function SecretCodeGate({ children }: { children: ReactNode }) {
  const [device, update] = useDeviceStore()
  if (!device) return null
  if (!device.code)
    return <SecretCodeForm onUnlock={(code) => update((current) => ({ ...current, code }))} />
  return (
    <WhenRefused onRefused={() => update((current) => ({ ...current, code: null }))}>
      {children}
    </WhenRefused>
  )
}

const isRefusal = (error: unknown) =>
  typeof error === 'object' && error !== null && 'data' in error && error.data === WRONG_TABLE_CODE

/** Forgets the code once the store refuses it, so the gate asks again. Other errors pass through. */
class WhenRefused extends Component<
  { onRefused: () => void; children: ReactNode },
  { error?: unknown }
> {
  override state: { error?: unknown } = {}

  static getDerivedStateFromError(error: unknown) {
    return { error }
  }

  override componentDidCatch(error: unknown) {
    if (isRefusal(error)) this.props.onRefused()
  }

  override render() {
    const { error } = this.state
    if (error === undefined) return this.props.children
    if (isRefusal(error)) return null
    throw error
  }
}

type Status = 'idle' | 'checking' | 'wrong' | 'unreachable'

const SAID: Record<Status, string> = {
  idle: '',
  checking: 'Checking…',
  wrong: 'That’s not it. Ask your DM.',
  unreachable: 'Couldn’t check the code. Check your connection and try again.',
}

/** Asks for the secret code once, or takes it from the link the DM sent. */
function SecretCodeForm({ onUnlock }: { onUnlock: (code: string) => void }) {
  const [typed, setTyped] = useState(() => codeInHash(location.hash) ?? '')
  const [status, setStatus] = useState<Status>('idle')

  async function open(code: string) {
    setStatus('checking')
    try {
      if (await checkTableCode(code)) onUnlock(code)
      else setStatus('wrong')
    } catch {
      setStatus('unreachable')
    }
  }

  useEffect(() => {
    const code = codeInHash(location.hash)
    if (!code) return
    // Out of the address, so a shared screenshot or a copied link doesn't give it away.
    history.replaceState(history.state, '', location.pathname + location.search)
    void open(code)
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- a link is read once, when it opens
  }, [])

  return (
    <form
      className="mx-auto grid w-full max-w-sm gap-3 px-4 py-16"
      onSubmit={(event) => {
        event.preventDefault()
        void open(typed.trim())
      }}
    >
      <Lock aria-hidden className="text-muted-foreground size-8" />
      <h1 className="text-xl font-semibold">What’s the secret code?</h1>
      <p className="text-muted-foreground text-sm">
        Your DM sent it to the table. This device remembers it after this once.
      </p>
      <Input
        aria-label="Secret code"
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        value={typed}
        onChange={(event) => {
          setTyped(event.target.value)
          setStatus('idle')
        }}
      />
      <output
        className={
          status === 'checking'
            ? 'text-muted-foreground min-h-5 text-sm'
            : 'text-destructive min-h-5 text-sm'
        }
      >
        {SAID[status]}
      </output>
      <Button type="submit" variant="primary" disabled={!typed.trim() || status === 'checking'}>
        Open
      </Button>
    </form>
  )
}
