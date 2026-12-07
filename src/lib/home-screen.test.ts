import { describe, expect, it } from 'vitest'

import { homeScreenOffer, homeScreenPlace } from './home-screen'

const IPHONE_SAFARI =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'
const IPHONE_CHROME =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1'
const IPHONE_INSTAGRAM =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 357.0.0.25.101'
const IPAD_DESKTOP_MODE =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15'
const ANDROID_CHROME =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
const MAC_CHROME =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

const place = (userAgent: string, standalone = false, maxTouchPoints = 5) =>
  homeScreenPlace({ userAgent, standalone, maxTouchPoints })

describe('homeScreenPlace', () => {
  it('knows the sheet already runs from the home screen', () => {
    expect(place(IPHONE_SAFARI, true)).toBe('installed')
    expect(place(ANDROID_CHROME, true)).toBe('installed')
  })

  it('tells iPhone browsers apart', () => {
    expect(place(IPHONE_SAFARI)).toBe('ios-safari')
    expect(place(IPHONE_CHROME)).toBe('ios-other')
    expect(place(IPHONE_INSTAGRAM)).toBe('ios-in-app')
  })

  it('treats an iPad that says it is a Mac as an iPad', () => {
    expect(place(IPAD_DESKTOP_MODE)).toBe('ios-safari')
    expect(place(IPAD_DESKTOP_MODE, false, 0)).toBe('desktop')
  })

  it('finds Android and computers', () => {
    expect(place(ANDROID_CHROME)).toBe('android')
    expect(place(MAC_CHROME, false, 0)).toBe('desktop')
  })
})

describe('homeScreenOffer', () => {
  const none = { canInstall: false, installed: false }
  const held = { canInstall: true, installed: false }

  it("uses the browser's install dialog whenever it has one, on a computer too", () => {
    expect(homeScreenOffer('android', held)).toBe('install-button')
    expect(homeScreenOffer('desktop', held)).toBe('install-button')
  })

  it('falls back to the steps for this browser', () => {
    expect(homeScreenOffer('android', none)).toBe('android-menu')
    expect(homeScreenOffer('ios-safari', none)).toBe('ios-safari')
    expect(homeScreenOffer('ios-in-app', none)).toBe('ios-in-app')
    expect(homeScreenOffer('desktop', none)).toBeNull()
  })

  it('says so once it is on the home screen', () => {
    expect(homeScreenOffer('installed', none)).toBe('installed')
    expect(homeScreenOffer('android', { canInstall: false, installed: true })).toBe('installed')
  })
})
