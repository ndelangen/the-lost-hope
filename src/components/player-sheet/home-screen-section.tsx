import {
  Check,
  Compass,
  Download,
  EllipsisVertical,
  Info,
  Share,
  Smartphone,
  SquarePlus,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'

import {
  homeScreenOffer,
  homeScreenPlace,
  installPromptState,
  promptInstall,
  readHomeScreenSignals,
  subscribeInstallPrompt,
} from '#/lib/home-screen'
import { hashWithCode } from '#/lib/table-code'

import { PlayButton } from './controls'
import { GroupTitle } from './layout'
import { useDeviceStore } from './use-device-store'

const CARD = 'bg-card flex w-full items-start gap-2.5 rounded-2xl border px-3 py-2.5 text-left'
const NOTE = 'text-muted-foreground text-[13px] leading-snug'

/** How this browser puts the sheet on the home screen, kept up to date as Android's offer comes. */
function useHomeScreenOffer() {
  const prompt = useSyncExternalStore(
    subscribeInstallPrompt,
    installPromptState,
    installPromptState,
  )
  const place = useMemo(() => homeScreenPlace(readHomeScreenSignals()), [])
  return { place, offer: homeScreenOffer(place, prompt) }
}

/**
 * The offer on the sheet itself, on a phone, until the player adds the sheet or says "Not now".
 * One short row, so the first screen still shows the damage abilities; on Android it installs in
 * one tap, elsewhere "Show me" opens the steps under it. Settings keeps the way back.
 */
export function HomeScreenPrompt() {
  const { place, offer } = useHomeScreenOffer()
  const [device, update] = useDeviceStore()
  const [open, setOpen] = useState(false)
  if (
    !offer ||
    offer === 'installed' ||
    place === 'desktop' ||
    !device ||
    device.homeScreenDeclined
  )
    return null
  return (
    <section aria-label="Home screen" className="grid gap-2 md:col-span-2">
      <div className="bg-card flex items-center gap-2 rounded-2xl border py-1.5 pr-1.5 pl-3">
        <Smartphone aria-hidden className="size-5 shrink-0" />
        <p className="min-w-0 flex-1 text-[14px] leading-tight font-bold">
          Put your sheet on your home screen
        </p>
        {offer === 'install-button' ? (
          <PlayButton size="sm" variant="primary" onClick={() => void promptInstall()}>
            <Download aria-hidden />
            Install
          </PlayButton>
        ) : (
          <PlayButton size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'Hide' : 'Show me'}
          </PlayButton>
        )}
        <PlayButton
          size="sm"
          variant="plain"
          aria-label="Not now"
          className="px-2"
          onClick={() => update((current) => ({ ...current, homeScreenDeclined: true }))}
        >
          <X aria-hidden />
        </PlayButton>
      </div>
      {open && offer !== 'install-button' ? (
        <>
          <HomeScreenCard offer={offer} />
          <p className={NOTE}>You can find this again in Settings.</p>
        </>
      ) : null}
    </section>
  )
}

/** The Settings section that tells the player how to put the sheet on their home screen. */
export function HomeScreenSection() {
  const { offer } = useHomeScreenOffer()
  if (!offer) return null

  return (
    <section className="grid gap-1.5">
      <GroupTitle>Home screen</GroupTitle>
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

/**
 * While an iPhone's steps are open, lets the home-screen app take the code along. That app keeps
 * its own memory and opens the address the page had when it was added, so the code goes into the
 * address.
 */
function useCodeForIphoneApp(steps: boolean) {
  const [device] = useDeviceStore()
  const code = device?.code
  useEffect(() => {
    if (!steps || !code) return undefined
    const page = location.pathname + location.search
    const before = location.hash
    history.replaceState(history.state, '', page + hashWithCode(code))
    return () => {
      if (location.hash === hashWithCode(code))
        history.replaceState(history.state, '', page + before)
    }
  }, [steps, code])
}

function HomeScreenCard({ offer }: { offer: Exclude<ReturnType<typeof homeScreenOffer>, null> }) {
  useCodeForIphoneApp(offer.startsWith('ios-'))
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

/** The code goes along in the address (`useCodeForIphoneApp`); the character does not. */
function IphoneMemoryNote() {
  return (
    <p className={`${NOTE} flex items-start gap-1.5`}>
      <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
      The home-screen app keeps its own memory. The first time you open it, it asks for your
      character once more.
    </p>
  )
}
