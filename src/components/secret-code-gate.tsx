import { Lock } from 'lucide-react'
import { Component, useEffect, useState, type ReactNode } from 'react'

import { useDeviceStore } from '#/components/player-sheet/use-device-store'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { checkTableCode, codeInHash } from '#/lib/table-code'

import { WRONG_TABLE_CODE } from '../../convex/tableCode'

/**
 * Shows its children only on a device that has someone's secret code, and asks for it otherwise.
 * The live store says whether a code is right, and refuses every read and change without it. The
 * device remembers it, next to the player's pick, until the DM changes it.
 */
export function SecretCodeGate({ children }: { children: ReactNode }) {
  const [device, update] = useDeviceStore()
  const code = device?.code
  const loaded = device !== undefined
  useEffect(() => {
    if (!loaded || !code) return
    const brought = takeCodeFromAddress()
    if (!brought || brought === code) return
    // A new link replaces the code; an old one, such as in a home screen icon, changes nothing.
    checkTableCode(brought)
      .then((known) => known && update((current) => ({ ...current, code: brought })))
      .catch(() => undefined)
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- a link is read once, when it opens
  }, [loaded])
  if (!device) return null
  if (!device.code)
    return <SecretCodeForm onUnlock={(code) => update((current) => ({ ...current, code }))} />
  return (
    <WhenRefused onRefused={() => update((current) => ({ ...current, code: null }))}>
      {children}
    </WhenRefused>
  )
}

/** Reads the code a link brought, and takes it out of the address so a copied link doesn't share it. */
function takeCodeFromAddress(): string | undefined {
  const code = codeInHash(location.hash)
  if (code) history.replaceState(history.state, '', location.pathname + location.search)
  return code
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
    const code = takeCodeFromAddress()
    if (code) void open(code)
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
      <h1 className="text-xl font-semibold">What’s your secret code?</h1>
      <p className="text-muted-foreground text-sm">
        Your DM sent you your own. This device remembers it after this once.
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
