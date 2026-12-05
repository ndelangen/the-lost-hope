import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'

/**
 * The player sheet: a player picks their character and plays them from a phone. It renders in
 * the browser only, because the sheet's state comes from the live store over a socket. The
 * screen, and with it the Convex client, is its own chunk that no other page loads.
 */
const PlayerSheetScreen = lazy(() =>
  import('#/components/player-sheet/screen').then((module) => ({
    default: module.PlayerSheetScreen,
  })),
)

export const Route = createFileRoute('/play')({
  ssr: false,
  head: () => ({ meta: [{ title: 'Player sheet | The Lost Hope' }] }),
  component: PlayPage,
})

function PlayPage() {
  return (
    <Suspense fallback={null}>
      <PlayerSheetScreen />
    </Suspense>
  )
}
