import { createFileRoute, notFound } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'

import { readDesignOptions } from '#/lib/play-prototype-options'

/**
 * The player sheet prototype is a local-dev tool for review; the public site never ships it. The
 * screen and everything it reads (stat blocks, the library, the sample data) load only in dev.
 */
const PlayPrototypeScreen = import.meta.env.DEV
  ? lazy(() =>
      import('#/components/play-prototype/screen').then((module) => ({
        default: module.PlayPrototypeScreen,
      })),
    )
  : undefined

export const Route = createFileRoute('/play')({
  // Design options by link: `/play?hp=sheet&spells=fight`. Anything unknown is dropped.
  validateSearch: readDesignOptions,
  loader: () => {
    if (!import.meta.env.DEV) throw notFound()
  },
  head: () => ({ meta: [{ title: 'Player sheet prototype | The Lost Hope' }] }),
  component: PlayPage,
})

function PlayPage() {
  if (!PlayPrototypeScreen) return null
  return (
    <Suspense fallback={null}>
      <PlayPrototypeScreen />
    </Suspense>
  )
}
