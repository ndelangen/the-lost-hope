import { describe, expect, it } from 'vitest'

import type { PlayEffect } from './player-sheet'
import { acNow, bonusNow, cantAct, rollNotes, speedNow } from './player-sheet-rolls'

const condition = (key: string, name: string): PlayEffect => ({
  id: 'one',
  name,
  duration: '',
  by: 'dm',
  about: { kind: 'condition', key },
})
const on = (effects: PlayEffect[], exhaustion = 0, hp = 10) => ({ effects, exhaustion, hp })

describe('what is on you does to a roll', () => {
  it('gives disadvantage on attacks while Poisoned, Prone or Restrained', () => {
    for (const key of ['poisoned', 'prone', 'restrained'])
      expect(rollNotes(on([condition(key, key)]), { kind: 'attack' })).toMatchObject([
        { disadvantage: true },
      ])
  })

  it('fails Strength and Dexterity saves while Stunned, and no others', () => {
    const stunned = on([condition('stunned', 'Stunned')])
    expect(rollNotes(stunned, { kind: 'save', ability: 'dex' })).toMatchObject([{ fails: true }])
    expect(rollNotes(stunned, { kind: 'save', ability: 'wis' })).toEqual([])
  })

  it('takes your own aura off your saves while you can’t act', () => {
    const save = { kind: 'save', ability: 'wis', aura: 2 } as const
    const held = rollNotes(on([condition('incapacitated', 'Incapacitated')]), save)
    expect(held).toMatchObject([{ from: 'Incapacitated', short: '−2' }])
    expect(bonusNow(7, held)).toBe(5)
    expect(rollNotes(on([condition('prone', 'Prone')]), save)).toEqual([])
    expect(rollNotes(on([condition('stunned', 'Stunned')]), { ...save, aura: 0 })).toEqual([])
  })

  it('adds a d4 to attacks and saves while blessed, not to checks', () => {
    const blessed = on([
      { id: 'one', name: 'Bless', duration: '', by: 'dm', about: { kind: 'spell', key: 'bless' } },
    ])
    expect(rollNotes(blessed, { kind: 'attack' })).toMatchObject([{ short: 'Add 1d4' }])
    expect(rollNotes(blessed, { kind: 'save', ability: 'con' })).toHaveLength(1)
    expect(rollNotes(blessed, { kind: 'check', ability: 'str' })).toEqual([])
  })

  it('reads the conditions a spell puts on you beside its own text', () => {
    const laughing: PlayEffect = {
      id: 'one',
      name: 'Hideous Laughter',
      duration: '',
      by: 'dm',
      about: { kind: 'spell', key: 'hideous_laughter' },
      conditions: ['prone', 'incapacitated'],
    }
    expect(rollNotes(on([laughing]), { kind: 'attack' })).toMatchObject([
      { from: 'Hideous Laughter', why: 'You’re Prone: roll two d20s and use the lower one.' },
    ])
    expect(cantAct(on([laughing]))).toBe(
      'Hideous Laughter leaves you Incapacitated: no actions, bonus actions or reactions.',
    )
  })

  it('takes exhaustion off every d20 roll and off your speed', () => {
    const tired = on([], 3)
    const notes = rollNotes(tired, { kind: 'initiative' })
    expect(bonusNow(2, notes)).toBe(-4)
    expect(speedNow(30, tired)).toEqual({ feet: 15, notes: ['Exhaustion 3: 15 ft. slower.'] })
  })
})

describe('whether you can act and move', () => {
  it('lets you act unless you are down or a condition says no', () => {
    expect(cantAct(on([condition('poisoned', 'Poisoned')]))).toBeUndefined()
    expect(cantAct(on([], 0, 0))).toBe('You’re at 0 HP.')
    expect(cantAct(on([condition('paralyzed', 'Paralyzed')]))).toBe(
      'You’re Paralyzed: no actions, bonus actions or reactions.',
    )
  })

  it('stops you while Grappled and slows you while Prone', () => {
    expect(speedNow(30, on([condition('grappled', 'Grappled')])).feet).toBe(0)
    expect(speedNow(30, on([condition('prone', 'Prone')]))).toMatchObject({ feet: 30 })
    expect(speedNow(30, on([condition('prone', 'Prone')])).notes).toHaveLength(1)
  })
})

describe('what is on you does to your AC', () => {
  const plate = { ac: 20, dexModifier: 2 }
  const spell = (key: string, by: PlayEffect['by'] = 'dm'): PlayEffect => ({
    id: key,
    name: key,
    duration: '',
    by,
    about: { kind: 'spell', key },
  })

  it('adds a spell while it is on you, and is normal again without it', () => {
    expect(acNow(plate, on([spell('shield')])).ac).toBe(25)
    expect(acNow(plate, on([spell('shield'), spell('slow')])).ac).toBe(23)
    expect(acNow(plate, on([condition('prone', 'Prone'), spell('bless')]))).toEqual({
      ac: 20,
      parts: [],
    })
  })

  it('counts the same spell once', () => {
    expect(acNow(plate, on([spell('haste'), { ...spell('haste'), id: 'two' }])).ac).toBe(22)
  })

  it('takes Mage Armor and Barkskin only when they are better', () => {
    const cloth = { ac: 12, dexModifier: 2 }
    expect(acNow(cloth, on([spell('shield'), spell('mage_armor')])).ac).toBe(20)
    expect(acNow(plate, on([spell('mage_armor')])).parts).toMatchObject([{ by: 0 }])
    expect(acNow(cloth, on([spell('barkskin'), spell('shield_of_faith')])).ac).toBe(17)
    expect(acNow(plate, on([spell('barkskin')])).ac).toBe(20)
  })

  it('drops your own spell when 0 HP ended its concentration', () => {
    const down = { ...on([spell('haste', 'you')]), lostConcentration: { effect: 'haste' } }
    expect(acNow(plate, down).ac).toBe(20)
    expect(acNow(plate, { ...down, lostConcentration: { effect: 'mine' } }).ac).toBe(22)
  })
})
