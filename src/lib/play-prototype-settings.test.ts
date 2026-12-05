import { describe, expect, it } from 'vitest'

import { DEFAULT_SETTINGS, HP_CONTROLS, readSettings } from './play-prototype-settings'

describe('player settings', () => {
  it('starts with the keypad at your thumb and help on', () => {
    expect(DEFAULT_SETTINGS).toEqual({ hpControl: 'sheet', help: true })
    expect(readSettings(undefined)).toEqual(DEFAULT_SETTINGS)
    expect(readSettings('nonsense')).toEqual(DEFAULT_SETTINGS)
  })

  it('keeps what the player picked', () => {
    for (const control of HP_CONTROLS)
      expect(readSettings({ hpControl: control.key, help: false })).toEqual({
        hpControl: control.key,
        help: false,
      })
  })

  it('drops a choice it does not know', () => {
    expect(readSettings({ hpControl: 'slider', help: 'yes' })).toEqual(DEFAULT_SETTINGS)
  })

  it('explains each way to change HP in one line', () => {
    expect(new Set(HP_CONTROLS.map((control) => control.key)).size).toBe(HP_CONTROLS.length)
    for (const control of HP_CONTROLS) expect(control.description).not.toContain('\n')
  })
})
