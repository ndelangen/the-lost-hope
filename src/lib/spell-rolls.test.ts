import { describe, expect, it } from 'vitest'

import { contentToText } from './campaign'
import { spells } from './library-spells'
import { campaignPickablePcs } from './play-pickable'
import { sheetFor } from './player-sheet-build'
import { changedNumbers, cutAtDice, differs, numberChange, SPELL_ROLLS } from './spell-rolls'

const sheets = campaignPickablePcs().map(({ key }) => sheetFor(key)!)
const spellOf = (key: string) =>
  sheets.map((sheet) => sheet.sheetSpells[key]).find((spell) => spell !== undefined)!
const at = (key: string, level: number) =>
  spellOf(key).atLevel[level]!.numbers.map(({ value, says }) => `${value} ${says}`)

/** Dice in a text that nobody rolls for the spell itself, by spell. */
const NOT_ROLLED: Readonly<Record<string, string>> = {}

describe('what a spell has you roll', () => {
  it('names the dice of every spell on a playable sheet whose rules have some', () => {
    const missing = sheets.flatMap((sheet) =>
      Object.values(sheet.sheetSpells)
        .filter((spell) => /\d+d\d+/.test(contentToText(spell.entry.text[0])))
        .filter((spell) => !spell.atLevel[spell.level]?.numbers.some(({ roll }) => roll))
        .map((spell) => spell.key),
    )
    expect(missing.filter((key) => !NOT_ROLLED[key])).toEqual([])
  })

  it('takes its dice from the rules text', () => {
    const wrong = Object.entries(SPELL_ROLLS).flatMap(([key, rolls]) => {
      const text = spells[key]?.text.map(contentToText).join(' ') ?? ''
      return rolls
        .filter(({ count, die }) => !text.includes(`${count}d${die}`))
        .map(({ count, die }) => `${key}: ${count}d${die}`)
    })
    expect(wrong).toEqual([])
  })

  it('grows with the slot, and with your spellcasting modifier', () => {
    expect(at('thunderwave', 1)).toEqual(['2d8 thunder damage'])
    expect(at('thunderwave', 2)).toEqual(['3d8 thunder damage'])
    expect(at('cloud_of_daggers', 3)).toEqual(['6d4 slashing damage'])
    expect(at('false_life', 2)).toEqual(['2d4 + 9 temporary hit points'])
    expect(at('magic_missile', 2)).toEqual(['1d4 + 1 force damage', '4 darts'])
    expect(at('cure_wounds', 1)[0]).toMatch(/^2d8 \+ \d+ hit points back$/)
  })

  it('goes by the character’s level for a cantrip', () => {
    expect(at('fire_bolt', 0)).toEqual(['2d10 fire damage'])
    expect(contentToText(spellOf('fire_bolt').atLevel[0]!.text![0])).toContain('2d10')
    expect(at('guidance', 0)).toEqual(['1d4 on a check with the skill you pick'])
    expect(spellOf('guidance').atLevel[0]!.text).toBeUndefined()
    expect(at('eldritch_blast', 0)).toEqual(['1d10 force damage', '2 beams'])
  })

  it('says what a slot does to a spell without dice', () => {
    expect(at('hex', 3)).toEqual(['1d6 extra necrotic damage', '8 hours at the longest'])
    expect(at('hold_person', 3)[0]).toMatch(/^2 /)
  })
})

describe('what changed between two levels', () => {
  it('is written as the difference', () => {
    expect(numberChange('2d8', '3d8')).toBe('+1d8')
    expect(numberChange('4d8', '2d8')).toBe('−2d8')
    expect(numberChange('2d4 + 4', '2d4 + 9')).toBe('+5')
    expect(numberChange('1', '2')).toBe('+1')
    expect(numberChange('1 hour', '8 hours')).toBe('+7 hours')
    expect(numberChange('Level 3', 'Level 4')).toBe('+1')
    expect(numberChange('1 hour', '30 minutes')).toBe('')
    expect(numberChange('2d8', '2d8')).toBeUndefined()
  })

  it('marks only the numbers that differ', () => {
    const [before, now] = [spellOf('witch_bolt').atLevel[1]!, spellOf('witch_bolt').atLevel[2]!]
    expect(changedNumbers(before.numbers, now.numbers).map(({ change }) => change)).toEqual([
      '+1d12',
      undefined,
    ])
    expect(differs(before.numbers, now.numbers)).toBe(true)
    expect(differs(now.numbers, now.numbers)).toBe(false)
  })

  it('finds the dice in a line of rules text', () => {
    expect(cutAtDice('takes 3d8 Thunder damage')).toEqual(['takes ', '3d8', ' Thunder damage'])
  })
})
