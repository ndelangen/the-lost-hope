import { useMutation, useQuery } from 'convex/react'
import { useState } from 'react'

import { Button } from '#/components/ui/button'
import { Inline, Stack } from '#/components/ui/layout'
import { refs, type PcKey } from '#/data/generated/refs'
import { LIVE_STORE_URL } from '#/lib/live-store/deployment'

import { api } from '../../../convex/_generated/api'
import { LiveStoreProvider } from './live-store-provider'

const PC_KEYS = Object.keys(refs.pcs) as PcKey[]

/** A dev-only check of the live store: read and change one PC's HP, live in every open window. */
export function StoreTestScreen() {
  const [pc, setPc] = useState<PcKey>(PC_KEYS[0])
  return (
    <LiveStoreProvider>
      <Stack className="mx-auto max-w-md gap-4 p-6">
        <h1 className="text-xl font-semibold">Live store test</h1>
        <p className="text-muted-foreground text-sm">
          Deployment: <code>{LIVE_STORE_URL}</code>
        </p>
        <label className="flex flex-col gap-1 text-sm">
          PC
          <select
            className="border-border bg-background h-10 rounded-lg border px-2"
            value={pc}
            onChange={(event) => setPc(event.target.value as PcKey)}
          >
            {PC_KEYS.map((key) => (
              <option key={key} value={key}>
                {key}
              </option>
            ))}
          </select>
        </label>
        <HitPoints pc={pc} />
      </Stack>
    </LiveStoreProvider>
  )
}

function HitPoints({ pc }: { pc: PcKey }) {
  const sheet = useQuery(api.sheets.get, { pc })
  const create = useMutation(api.sheets.create)
  const adjust = useMutation(api.sheets.adjust)

  if (sheet === undefined) return <p data-testid="status">Loading…</p>
  if (sheet === null) {
    return (
      <Stack className="gap-2">
        <p data-testid="status">No live sheet for {pc} yet.</p>
        <Button onClick={() => void create({ pc, hp: 10 })}>Create it at 10 HP</Button>
      </Stack>
    )
  }
  return (
    <Inline className="items-center gap-3">
      <Button aria-label="Lose 1 HP" onClick={() => void adjust({ pc, field: 'hp', by: -1 })}>
        −1
      </Button>
      <output data-testid="hp" className="text-3xl font-semibold tabular-nums">
        {sheet.hp}
      </output>
      <Button aria-label="Gain 1 HP" onClick={() => void adjust({ pc, field: 'hp', by: 1 })}>
        +1
      </Button>
    </Inline>
  )
}
