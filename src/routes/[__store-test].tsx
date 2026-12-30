import { createFileRoute, notFound } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'

import { SecretCodeGate } from '#/components/secret-code-gate'

/**
 * A local-dev check that the live store reads and writes a PC's sheet and that a change shows up in
 * every open window. The public site never ships it, nor the Convex client it loads.
 */
const StoreTestScreen = import.meta.env.DEV
  ? lazy(() =>
      import('#/components/live-store/store-test-screen').then((module) => ({
        default: module.StoreTestScreen,
      })),
    )
  : undefined

export const Route = createFileRoute('/__store-test')({
  ssr: false,
  loader: () => {
    if (!import.meta.env.DEV) throw notFound()
  },
  head: () => ({ meta: [{ title: 'Live store test | The Lost Hope' }] }),
  component: StoreTestPage,
})

function StoreTestPage() {
  if (!StoreTestScreen) return null
  return (
    <SecretCodeGate>
      <Suspense fallback={null}>
        <StoreTestScreen />
      </Suspense>
    </SecretCodeGate>
  )
}
