import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'

import { storedPc } from '#/components/player-sheet/use-device-store'
import { SecretCodeGate } from '#/components/secret-code-gate'
import { listenForInstallPrompt } from '#/lib/home-screen'
import { fetchPlayPack } from '#/lib/play-pack'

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

// Android's install offer comes once, early: keep it for the Settings pane's Install button.
listenForInstallPrompt()

export const Route = createFileRoute('/play')({
  ssr: false,
  head: () => ({
    meta: [
      { title: 'Player sheet | The Lost Hope' },
      // Opened from the home screen, the sheet fills the whole screen, so its tab bar sits on the
      // bottom edge. Its bars keep clear of the clock and the home bar with the safe-area insets.
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1, viewport-fit=cover',
      },
      // Put on a home screen, the sheet opens as its own app; on an iPhone the page runs under
      // the clock, which the screen's top inset keeps clear.
      { name: 'mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-title', content: 'Lost Hope' },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
    ],
    links: [{ rel: 'manifest', href: '/play.webmanifest' }],
  }),
  loader: loadStoredPack,
  component: PlayPage,
  errorComponent: PlayError,
})

/** A returning player's pack starts loading alongside the screen's code, not after it. */
function loadStoredPack() {
  const pc = storedPc()
  if (pc) fetchPlayPack(pc).catch(() => undefined)
}

/** When the sheet breaks, such as on a page left open across a release: a fresh start fixes it. */
function PlayError() {
  return (
    <div role="alert" className="grid max-w-[560px] gap-3 p-6">
      <h1 className="text-xl font-extrabold">Your sheet stopped working</h1>
      <p>Everything marked “Saved” is safe. Open the sheet again to go on.</p>
      <button
        type="button"
        onClick={() => location.reload()}
        className="bg-primary text-primary-foreground min-h-12 cursor-pointer rounded-xl px-4 font-bold"
      >
        Open it again
      </button>
    </div>
  )
}

function PlayPage() {
  return (
    <SecretCodeGate>
      <Suspense fallback={null}>
        <PlayerSheetScreen />
      </Suspense>
    </SecretCodeGate>
  )
}
