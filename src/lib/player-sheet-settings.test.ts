import { describe, expect, it } from 'vitest'

import {
  DEFAULT_SETTINGS,
  HP_CONTROLS,
  readPins,
  readSettings,
  togglePin,
} from './player-sheet-settings'

describe('player settings', () => {
  it('starts with the keypad at your thumb, help on, the spell slots in view and motion as the phone asks', () => {
    expect(DEFAULT_SETTINGS).toEqual({
      hpControl: 'sheet',
      help: true,
      awake: true,
      stickySlots: true,
      showDeathSaves: true,
      animations: 'phone',
    })
    expect(readSettings(undefined)).toEqual(DEFAULT_SETTINGS)
    expect(readSettings('nonsense')).toEqual(DEFAULT_SETTINGS)
  })

  it('keeps what the player picked', () => {
    for (const control of HP_CONTROLS)
      expect(
        readSettings({
          hpControl: control.key,
          help: false,
          awake: false,
          stickySlots: false,
          showDeathSaves: false,
          animations: 'full',
        }),
      ).toEqual({
        hpControl: control.key,
        help: false,
        awake: false,
        stickySlots: false,
        showDeathSaves: false,
        animations: 'full',
      })
    expect(readSettings({ animations: 'off' }).animations).toBe('off')
  })

  it('drops a choice it does not know', () => {
    expect(readSettings({ hpControl: 'slider', help: 'yes', animations: 'wild' })).toEqual(
      DEFAULT_SETTINGS,
    )
  })

  it('explains each way to change HP in one line', () => {
    expect(new Set(HP_CONTROLS.map((control) => control.key)).size).toBe(HP_CONTROLS.length)
    for (const control of HP_CONTROLS) expect(control.description).not.toContain('\n')
  })
})

describe('pins', () => {
  it('pins and unpins by character, and drops what it cannot read', () => {
    expect(togglePin(togglePin([], 'attack:rapier'), 'spell:shield')).toEqual([
      'attack:rapier',
      'spell:shield',
    ])
    expect(togglePin(['attack:rapier'], 'attack:rapier')).toEqual([])
    expect(readPins({ devan: ['attack:warhammer', 3], auren: 'x' })).toEqual({
      devan: ['attack:warhammer'],
    })
    expect(readPins(null)).toEqual({})
  })
})
