/**
 * Putting the player sheet on a phone's home screen. Android browsers offer their own install
 * dialog through `beforeinstallprompt`; iPhones have no such call, so the player follows a few
 * steps in the share menu. Which way applies is read from the browser's user agent.
 */

/** Where the player is, as far as installing goes. */
export type HomeScreenPlace =
  /** Already opened from the home screen. */
  | 'installed'
  /** Safari on an iPhone or iPad: Share, then Add to Home Screen. */
  | 'ios-safari'
  /** Chrome, Firefox or Edge on an iPhone: their share menu has Add to Home Screen too. */
  | 'ios-other'
  /** A browser inside another app (WhatsApp, Discord, Instagram): open the page in Safari first. */
  | 'ios-in-app'
  /** An Android browser: its install dialog, or its menu. */
  | 'android'
  /** A computer: nothing to put on a home screen. */
  | 'desktop'

export type HomeScreenSignals = {
  userAgent: string
  /** `display-mode: standalone` matches, or Safari's `navigator.standalone` is set. */
  standalone: boolean
  /** Touch points; an iPad on iPadOS 13+ says it is a Mac and differs only here. */
  maxTouchPoints: number
}

const IN_APP = /FBAN|FBAV|Instagram|WhatsApp|Discord|Line\/|Snapchat|Twitter|MicroMessenger|GSA\//u
const IOS_OTHER = /CriOS|FxiOS|EdgiOS|OPiOS/u

/** Which way of putting the sheet on the home screen applies to this browser. */
export function homeScreenPlace({
  userAgent,
  standalone,
  maxTouchPoints,
}: HomeScreenSignals): HomeScreenPlace {
  if (standalone) return 'installed'
  const ios =
    /iPhone|iPad|iPod/u.test(userAgent) || (/Macintosh/u.test(userAgent) && maxTouchPoints > 1)
  if (ios) {
    if (IN_APP.test(userAgent)) return 'ios-in-app'
    if (IOS_OTHER.test(userAgent)) return 'ios-other'
    return 'ios-safari'
  }
  if (/Android/u.test(userAgent)) return 'android'
  return 'desktop'
}

/**
 * The script in the page's head that names the web app's manifest, everywhere but on an iPhone or
 * iPad. There the manifest would fix the address the home-screen app opens, and that address is
 * how the app gets the player's code (`useCodeForIphoneApp`); the page's `apple-…` tags already say
 * the rest. An iPhone reads the manifest as the page loads, so taking it away later is too late.
 */
export const manifestScript = (href: string) =>
  [
    `(()=>{var n=navigator,u=n.userAgent;`,
    `if(/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&n.maxTouchPoints>1))return;`,
    `var l=document.createElement('link');l.rel='manifest';l.href=${JSON.stringify(href)};`,
    `document.head.appendChild(l)})()`,
  ].join('')

/** This browser's signals, read in the browser only. */
export function readHomeScreenSignals(): HomeScreenSignals {
  const standalone =
    matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  return { userAgent: navigator.userAgent, standalone, maxTouchPoints: navigator.maxTouchPoints }
}

/** Chrome's install event; not in TypeScript's DOM types. */
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let waiting: InstallPromptEvent | null = null
let installed = false
const listeners = new Set<() => void>()
const notify = () => {
  for (const listener of listeners) listener()
}

/**
 * Keeps the browser's install offer for later, so the Settings pane can show an Install button.
 * Chrome fires it once, soon after the page loads, so the play route calls this as it loads.
 */
export function listenForInstallPrompt() {
  if (typeof window === 'undefined') return
  addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    waiting = event as InstallPromptEvent
    notify()
  })
  addEventListener('appinstalled', () => {
    waiting = null
    installed = true
    notify()
  })
}

export type InstallPromptState = { canInstall: boolean; installed: boolean }

export function subscribeInstallPrompt(onChange: () => void) {
  listeners.add(onChange)
  return () => {
    listeners.delete(onChange)
  }
}

let snapshot: InstallPromptState = { canInstall: false, installed: false }
export function installPromptState(): InstallPromptState {
  if (snapshot.canInstall !== (waiting !== null) || snapshot.installed !== installed) {
    snapshot = { canInstall: waiting !== null, installed }
  }
  return snapshot
}

/** Opens the browser's own install dialog; it can be used once. */
export async function promptInstall() {
  const event = waiting
  if (!event) return
  waiting = null
  notify()
  await event.prompt()
  const { outcome } = await event.userChoice
  if (outcome === 'accepted') installed = true
  notify()
}

/** What the Settings pane shows about the home screen; null shows nothing. */
export type HomeScreenOffer =
  | 'installed'
  | 'install-button'
  | 'android-menu'
  | 'ios-safari'
  | 'ios-other'
  | 'ios-in-app'
  | null

/**
 * The one way to offer: the browser's own install dialog whenever it has one, else the steps for
 * this browser. A computer gets nothing, since the sheet is made for a phone.
 */
export function homeScreenOffer(
  place: HomeScreenPlace,
  prompt: InstallPromptState,
): HomeScreenOffer {
  if (place === 'installed' || prompt.installed) return 'installed'
  if (prompt.canInstall) return 'install-button'
  if (place === 'android') return 'android-menu'
  if (place === 'desktop') return null
  return place
}
