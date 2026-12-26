import { describe, expect, it } from 'vitest'

import {
  ANIMATIONS,
  arrivals,
  castPace,
  castScale,
  DURATION,
  motionMode,
  phoneSays,
  readAnimations,
  signedChange,
  turnTo,
  vitalsChange,
} from './player-sheet-motion'

describe('how much the sheet moves', () => {
  it('follows the phone until the player picks', () => {
    expect(motionMode('phone', false)).toBe('full')
    expect(motionMode('phone', true)).toBe('calm')
  })

  it('moves in full when asked to, even on a phone that reduces motion', () => {
    expect(motionMode('full', true)).toBe('full')
    expect(motionMode('full', false)).toBe('full')
  })

  it('stays still when turned off, whatever the phone says', () => {
    expect(motionMode('off', false)).toBe('off')
    expect(motionMode('off', true)).toBe('off')
  })

  it('reads a stored choice, and follows the phone for one it does not know', () => {
    for (const { key } of ANIMATIONS) expect(readAnimations(key)).toBe(key)
    expect(readAnimations('wild')).toBe('phone')
    expect(readAnimations(undefined)).toBe('phone')
    expect(readAnimations(true)).toBe('phone')
  })

  it('offers each choice once, the phone first, each explained in one line', () => {
    expect(ANIMATIONS.map(({ key }) => key)).toEqual(['phone', 'full', 'off'])
    for (const { description } of ANIMATIONS) expect(description).not.toContain('\n')
  })

  it('says what following the phone does right now', () => {
    expect(phoneSays(true)).toContain('fades')
    expect(phoneSays(false)).toContain('moves')
  })
})

describe('motion timings', () => {
  it('keeps everyday motion short and the biggest moment within 600 ms', () => {
    expect(DURATION.press).toBeLessThanOrEqual(150)
    for (const key of ['tick', 'swift', 'settle'] as const) {
      expect(DURATION[key]).toBeGreaterThanOrEqual(120)
      expect(DURATION[key]).toBeLessThanOrEqual(250)
    }
    expect(DURATION.moment).toBeLessThan(DURATION.grand)
    expect(DURATION.grand).toBeLessThanOrEqual(600)
  })

  it('throws a higher slot further, up to a limit', () => {
    expect(castScale(0)).toBeCloseTo(0.85)
    expect(castScale(1)).toBeGreaterThan(castScale(0))
    expect(castScale(3)).toBeGreaterThan(castScale(1))
    expect(castScale(9)).toBe(1.6)
    expect(castScale(-1)).toBeCloseTo(0.85)
  })

  it('keeps the longest spark of the biggest cast within the longest moment', () => {
    expect(castPace(1)).toBe(castScale(1))
    expect(castPace(9)).toBe(1.25)
    // The longest spark is 420 ms at pace 1, with motes starting up to 112 ms in on 380 ms.
    expect(420 * castPace(9)).toBeLessThanOrEqual(DURATION.grand)
    expect(380 * castPace(9) + 112).toBeLessThanOrEqual(DURATION.grand)
  })
})

describe('a change in hit points', () => {
  it('says how far the hit points and the temp HP moved', () => {
    expect(vitalsChange({ hp: 30, temp: 0 }, { hp: 24, temp: 0 }, 40)).toEqual({
      hp: -6,
      temp: 0,
      weight: 'light',
    })
    expect(vitalsChange({ hp: 30, temp: 5 }, { hp: 28, temp: 0 }, 40)).toMatchObject({
      hp: -2,
      temp: -5,
    })
    expect(vitalsChange({ hp: 30, temp: 0 }, { hp: 30, temp: 8 }, 40)).toMatchObject({
      hp: 0,
      temp: 8,
    })
  })

  it('lands hard when more than a quarter of the maximum goes at once', () => {
    expect(vitalsChange({ hp: 40, temp: 0 }, { hp: 30, temp: 0 }, 40).weight).toBe('light')
    expect(vitalsChange({ hp: 40, temp: 0 }, { hp: 29, temp: 0 }, 40).weight).toBe('heavy')
  })

  it('knows dropping to 0 and getting up from it', () => {
    expect(vitalsChange({ hp: 3, temp: 0 }, { hp: 0, temp: 0 }, 40).weight).toBe('down')
    expect(vitalsChange({ hp: 0, temp: 0 }, { hp: 1, temp: 0 }, 40).weight).toBe('up')
    // Healing someone who stands is no getting up, however much it is.
    expect(vitalsChange({ hp: 1, temp: 0 }, { hp: 40, temp: 0 }, 40).weight).toBe('light')
    // Temp HP soaking a hit at 0 HP is not dropping again.
    expect(vitalsChange({ hp: 0, temp: 4 }, { hp: 0, temp: 0 }, 40).weight).toBe('light')
  })

  it('writes a change with its sign', () => {
    expect(signedChange(7)).toBe('+7')
    expect(signedChange(-12)).toBe('−12')
  })
})

describe('what arrived and which way', () => {
  it('finds the new ones in a list by where they stand', () => {
    expect(arrivals(['a', 'b'], ['a', 'c', 'b', 'd'])).toEqual([1, 3])
    expect(arrivals(['a', 'b'], ['b'])).toEqual([])
    expect(arrivals([], ['a'])).toEqual([0])
  })

  it('brings a panel in from the side its tab is on', () => {
    const tabs = ['combat', 'roleplay', 'bag', 'rest'] as const
    expect(turnTo(tabs, 'combat', 'bag')).toBe('right')
    expect(turnTo(tabs, 'rest', 'roleplay')).toBe('left')
    expect(turnTo(tabs, 'bag', 'bag')).toBeUndefined()
  })
})
