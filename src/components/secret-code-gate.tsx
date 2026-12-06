import { Lock } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { useDeviceStore } from '#/components/player-sheet/use-device-store'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { isSecretCode } from '#/lib/secret-code'

/**
 * Shows its children only on a device that has been given the table's secret code, and asks for
 * it otherwise. The device remembers it, next to the player's pick.
 */
export function SecretCodeGate({ children }: { children: ReactNode }) {
  const [device, update] = useDeviceStore()
  if (!device) return null
  if (device.unlocked) return children
  return <SecretCodeForm onUnlock={() => update((current) => ({ ...current, unlocked: true }))} />
}

/** Asks for the secret code once. */
export function SecretCodeForm({ onUnlock }: { onUnlock: () => void }) {
  const [typed, setTyped] = useState('')
  const [wrong, setWrong] = useState(false)
  return (
    <form
      className="mx-auto grid w-full max-w-sm gap-3 px-4 py-16"
      onSubmit={(event) => {
        event.preventDefault()
        if (isSecretCode(typed)) onUnlock()
        else setWrong(true)
      }}
    >
      <Lock aria-hidden className="text-muted-foreground size-8" />
      <h1 className="text-xl font-semibold">What’s the secret code?</h1>
      <p className="text-muted-foreground text-sm">
        Your DM told the table. This device remembers it after this once.
      </p>
      <Input
        aria-label="Secret code"
        autoComplete="off"
        autoCapitalize="none"
        value={typed}
        onChange={(event) => {
          setTyped(event.target.value)
          setWrong(false)
        }}
      />
      <output className="text-destructive min-h-5 text-sm">
        {wrong ? 'That’s not it. Ask your DM.' : ''}
      </output>
      <Button type="submit" variant="primary" disabled={!typed.trim()}>
        Open
      </Button>
    </form>
  )
}
