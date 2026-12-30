import { createFileRoute } from '@tanstack/react-router'

import { PlayerSheetScreen } from '#/components/player-sheet/screen'
import { SheetBones } from '#/components/player-sheet/sheet-bones'
import { openingPc, STORAGE_KEY, useDeviceStore } from '#/components/player-sheet/use-device-store'
import { SecretCodeGate } from '#/components/secret-code-gate'
import { listenForInstallPrompt, manifestScript } from '#/lib/home-screen'
import { LIVE_STORE_URL } from '#/lib/live-store/deployment'
import { fetchPlayPack, playPackPath } from '#/lib/play-pack'
import { firstPaintScript } from '#/lib/player-sheet-first-paint'

import sheetStyles from '#/components/player-sheet/sheet.css?url'

/**
 * The player sheet: a player picks their character and plays them from a phone. It renders in
 * the browser only, because the sheet's state comes from the live store over a socket.
 */

// Android's install offer comes once, early: keep it for the Settings pane's Install button.
listenForInstallPrompt()

export const Route = createFileRoute('/play')({
  ssr: false,
  // The bones travel with the screen's code and not with the site's: no other page carries them.
  // The page the server sends still holds them, already drawn.
  codeSplitGroupings: [['component', 'pendingComponent', 'errorComponent']],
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
    links: [
      // The sheet's look and motion: a stylesheet of its own that only this page asks for. It is
      // in the page the server sends, so the bones are drawn in the sheet's colours at once.
      { rel: 'stylesheet', href: sheetStyles },
      // The sheet's state comes from the live store: start reaching it with the first bytes.
      { rel: 'preconnect', href: LIVE_STORE_URL },
    ],
    // Before anything is drawn: the look of a returning player's character, and their pack.
    scripts: [
      { children: firstPaintScript(STORAGE_KEY, playPackPath) },
      { children: manifestScript('/play.webmanifest') },
    ],
  }),
  loader: loadOpeningPack,
  component: PlayPage,
  // The page the server sends holds the sheet's bones, and so does the wait for its code. The
  // bones are the sheet's own shape, so they show at once and leave the moment the sheet is ready:
  // the router's usual half second of holding a loading screen would only delay it.
  pendingComponent: SheetBones,
  pendingMs: 0,
  pendingMinMs: 0,
  errorComponent: PlayError,
})

/** The pack of the character about to show loads alongside the screen's code, not after it. */
function loadOpeningPack() {
  const pc = openingPc()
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

/**
 * The screen is part of this page's own code, which the server names in the page it sends: the
 * phone fetches it, and the live store's client with it, alongside the site's code and not after.
 * No other page loads it.
 */
function PlayPage() {
  const [device] = useDeviceStore()
  // Until this device's storage is read, the bones stay: nothing blinks in between.
  if (!device) return <SheetBones />
  return (
    <SecretCodeGate>
      <PlayerSheetScreen />
    </SecretCodeGate>
  )
}
