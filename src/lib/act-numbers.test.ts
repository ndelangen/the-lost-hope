import { expect, it } from 'vitest'

import type { Ability } from '#/definitions/stat-block'

import { actChanges, actNumbers, healingNumbers } from './act-numbers'
import { ruleRef } from './rules'
import type { StatPart } from './stat-block'

const damage = (amount: number, roll: string): StatPart => ({
  kind: 'damage',
  amount,
  roll,
  type: ruleRef('fire'),
})
const saving = (dice: number, average: number) =>
  actNumbers({ save: { ability: 'dex', onSuccess: 'half' } } as unknown as Ability, [
    { kind: 'value', text: ' 15 Dex ' },
    { kind: 'text', text: ', ' },
    damage(average, `${dice}d6`),
  ])

it('gives an attack its d20, its average with the dice, and its two-handed damage', () => {
  expect(
    actNumbers({} as Ability, [
      { kind: 'value', text: '+5' },
      { kind: 'text', text: ', ' },
      damage(7, '1d8 + 3'),
      { kind: 'text', text: ', or ' },
      damage(8, '1d10 + 3'),
    ]),
  ).toMatchObject([
    { value: 'd20 + 5', says: 'to hit' },
    { value: '7', roll: '1d8 + 3', when: 'On a hit' },
    { value: '8', roll: '1d10 + 3', when: 'Or with two hands' },
  ])
})

it('keeps an attack that also asks for a save an attack', () => {
  const claws = { attack: {}, save: { ability: 'con', onSuccess: 'none' } } as unknown as Ability
  expect(actNumbers(claws, [{ kind: 'value', text: '+4' }, damage(7, '2d4 + 2')])).toMatchObject([
    { value: 'd20 + 4', says: 'to hit' },
    { value: '7', when: 'On a hit' },
  ])
})

it('gives a save its DC and says what saving does', () => {
  expect(saving(8, 28)).toMatchObject([
    { value: 'DC 15', says: 'They roll a Dexterity save' },
    { value: '28', roll: '8d6', when: 'Half if they save' },
  ])
})

it('says what another level changes, in the dice', () => {
  expect(actChanges(saving(8, 28), saving(9, 31))).toEqual([undefined, '+1d6'])
  expect(actChanges(saving(9, 31), saving(8, 28))).toEqual([undefined, '−1d6'])
  expect(actChanges(saving(8, 28), saving(8, 28))).toEqual([undefined, undefined])
})

it('gives a healing spell its average', () => {
  expect(healingNumbers('2d4 + 4 hit points back')).toMatchObject([{ value: '9', roll: '2d4 + 4' }])
  expect(healingNumbers('3 creatures')).toEqual([])
})

it('has no lines for an ability without numbers', () => {
  expect(actNumbers({} as Ability, undefined)).toEqual([])
})
