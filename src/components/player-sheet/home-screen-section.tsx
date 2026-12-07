import {
  Check,
  Compass,
  Download,
  EllipsisVertical,
  Info,
  Share,
  Smartphone,
  SquarePlus,
} from 'lucide-react'
import { useMemo, useSyncExternalStore, type ReactNode } from 'react'

import {
  homeScreenOffer,
  homeScreenPlace,
  installPromptState,
  promptInstall,
  readHomeScreenSignals,
  subscribeInstallPrompt,
} from '#/lib/home-screen'

import { PlayButton } from './controls'

const GROUP_TITLE = 'text-muted-foreground text-xs font-bold tracking-wider uppercase'
const CARD = 'bg-card flex w-full items-start gap-2.5 rounded-2xl border px-3 py-2.5 text-left'
const NOTE = 'text-muted-foreground text-[13px] leading-snug'

/** The Settings section that tells the player how to put the sheet on their home screen. */
export function HomeScreenSection() {
  const prompt = useSyncExternalStore(
    subscribeInstallPrompt,
    installPromptState,
    installPromptState,
  )
  const place = useMemo(() => homeScreenPlace(readHomeScreenSignals()), [])
  const offer = homeScreenOffer(place, prompt)
  if (!offer) return null

  return (
    <section className="grid gap-1.5">
      <h3 className={GROUP_TITLE}>Home screen</h3>
      {offer === 'installed' ? (
        <p className={`${NOTE} flex items-center gap-1.5`}>
          <Check aria-hidden className="size-4 shrink-0" />
          You’re in the home-screen app.
        </p>
      ) : (
        <>
          <p className={`${NOTE} -mt-1`}>
            Put your sheet on your phone’s home screen. It opens full screen, like an app.
          </p>
          <HomeScreenCard offer={offer} />
        </>
      )}
    </section>
  )
}

function HomeScreenCard({ offer }: { offer: Exclude<ReturnType<typeof homeScreenOffer>, null> }) {
  switch (offer) {
    case 'install-button':
      return (
        <Card icon={<Smartphone />} label="Add to your home screen">
          <div className="flex items-center gap-2">
            <p className={`${NOTE} flex-1`}>Your browser will ask you to confirm.</p>
            <PlayButton size="sm" variant="primary" onClick={() => void promptInstall()}>
              <Download aria-hidden />
              Install
            </PlayButton>
          </div>
        </Card>
      )
    case 'android-menu':
      return (
        <Card icon={<EllipsisVertical />} label="Add it from your browser menu">
          <p className={NOTE}>
            Tap ⋮ at the top of your browser, then <b>Add to Home screen</b> or <b>Install app</b>.
          </p>
          <p className={NOTE}>Already added? Open it from your home screen instead.</p>
        </Card>
      )
    case 'ios-safari':
    case 'ios-other':
      return (
        <Card
          icon={<Share />}
          label={offer === 'ios-safari' ? 'Add it from Safari' : 'Add it from the Share menu'}
        >
          <ol className="grid gap-1.5 text-[14px]">
            <Step n={1}>
              {offer === 'ios-safari'
                ? 'Tap the Share button'
                : 'Tap the Share button, next to the address'}
              <Share aria-hidden />
            </Step>
            <Step n={2}>
              <span>
                Scroll down and tap <b>Add to Home Screen</b>
              </span>
              <SquarePlus aria-hidden />
            </Step>
            <Step n={3}>
              <span>
                Tap <b>Add</b>
              </span>
            </Step>
          </ol>
          {offer === 'ios-other' ? (
            <p className={NOTE}>No Add to Home Screen there? Open this page in Safari.</p>
          ) : null}
          <IphoneMemoryNote />
        </Card>
      )
    case 'ios-in-app':
      return (
        <Card icon={<Compass />} label="Open this page in Safari first">
          <p className={NOTE}>
            This app’s built-in browser can’t add your sheet to the home screen. Open the menu here,
            choose <b>Open in Safari</b> (or <b>Open in browser</b>), then come back to Settings.
          </p>
          <IphoneMemoryNote />
        </Card>
      )
    case 'installed':
      return null
  }
}

/** One way of adding the sheet: its icon, what to do, and how. */
function Card({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className={CARD}>
      <span aria-hidden className="mt-0.5 [&_svg]:size-5 [&_svg]:shrink-0">
        {icon}
      </span>
      <div className="grid min-w-0 flex-1 gap-1.5">
        <b className="block leading-tight">{label}</b>
        {children}
      </div>
    </div>
  )
}

function Step({ n, children }: { n: number; children: ReactNode }) {
  return (
    <li className="flex items-center gap-2">
      <span
        aria-hidden
        className="bg-muted grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold"
      >
        {n}
      </span>
      <span className="min-w-0 [&_svg]:ml-1 [&_svg]:inline [&_svg]:size-4 [&_svg]:align-[-3px]">
        {children}
      </span>
    </li>
  )
}

/** Agreed: the iPhone's home-screen app asks for the code and the character once more. */
function IphoneMemoryNote() {
  return (
    <p className={`${NOTE} flex items-start gap-1.5`}>
      <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
      The home-screen app keeps its own memory. The first time you open it, it asks for the secret
      code and your character once more.
    </p>
  )
}
