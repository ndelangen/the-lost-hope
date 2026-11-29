import { refs } from '#/data/generated/refs.ts'
import { create } from '#/definitions/rule.ts'

const equipment = (anchor: string) => ({ page: 'equipment', anchor }) as const

// Weapon properties. Reach and Range are the combat terms of the same name.

export const ammunition = create({
  name: 'Ammunition',
  category: 'weaponProperty',
  summary: [
    'Needs ammunition to make a ranged attack; each attack uses one piece. You can recover half of what you used after the fight.',
  ],
  source: equipment('Ammunition'),
})

export const finesse = create({
  name: 'Finesse',
  category: 'weaponProperty',
  summary: [
    'Attack and damage rolls use your choice of Strength or Dexterity, the same one for both.',
  ],
  source: equipment('Finesse'),
})

export const heavy = create({
  name: 'Heavy',
  category: 'weaponProperty',
  summary: [
    'You have ',
    refs.rules.disadvantage,
    ' on attack rolls with it unless you have Strength 13 (melee) or Dexterity 13 (ranged) or higher.',
  ],
  source: equipment('Heavy'),
})

export const light = create({
  name: 'Light',
  category: 'weaponProperty',
  summary: [
    'After attacking with it, you can make one extra attack as a ',
    refs.rules.bonus_action,
    ' with a different Light weapon, without adding your ability modifier to its damage.',
  ],
  source: equipment('Light'),
})

export const loading = create({
  name: 'Loading',
  category: 'weaponProperty',
  summary: [
    'You can fire only one piece of ammunition from it per action, bonus action or reaction.',
  ],
  source: equipment('Loading'),
})

export const thrown = create({
  name: 'Thrown',
  category: 'weaponProperty',
  summary: [
    'You can throw it to make a ranged attack, using the same ability modifier as for a melee attack with it.',
  ],
  source: equipment('Thrown'),
})

export const two_handed = create({
  name: 'Two-Handed',
  category: 'weaponProperty',
  summary: ['You need two hands to attack with it.'],
  source: equipment('TwoHanded'),
})

export const versatile = create({
  name: 'Versatile',
  category: 'weaponProperty',
  summary: ['You can wield it with one or two hands; with two it deals the larger damage die.'],
  source: equipment('Versatile'),
})

// Weapon masteries.

export const cleave = create({
  name: 'Cleave',
  category: 'weaponMastery',
  summary: [
    'When you hit with a melee attack, you can attack a second creature within 5 feet of the first, without adding your ability modifier to its damage. Once per turn.',
  ],
  source: equipment('Cleave'),
})

export const graze = create({
  name: 'Graze',
  category: 'weaponMastery',
  summary: [
    'When you miss, the target still takes damage equal to the ability modifier you used for the attack.',
  ],
  source: equipment('Graze'),
})

export const nick = create({
  name: 'Nick',
  category: 'weaponMastery',
  summary: [
    'The extra attack from the Light property is part of your Attack action instead of a ',
    refs.rules.bonus_action,
    '. Once per turn.',
  ],
  source: equipment('Nick'),
})

export const push = create({
  name: 'Push',
  category: 'weaponMastery',
  summary: ['When you hit, you can push a Large or smaller creature up to 10 feet straight away.'],
  source: equipment('Push'),
})

export const sap = create({
  name: 'Sap',
  category: 'weaponMastery',
  summary: [
    'When you hit, the creature has ',
    refs.rules.disadvantage,
    ' on its next attack roll before the start of your next turn.',
  ],
  source: equipment('Sap'),
})

export const slow = create({
  name: 'Slow',
  category: 'weaponMastery',
  summary: [
    'When you hit and deal damage, the creature’s speed drops by 10 feet until the start of your next turn. It doesn’t stack.',
  ],
  source: equipment('Slow'),
})

export const topple = create({
  name: 'Topple',
  category: 'weaponMastery',
  summary: [
    'When you hit, the creature makes a Constitution save (DC 8 + the attack’s ability modifier + proficiency bonus) or falls ',
    refs.rules.prone,
    '.',
  ],
  source: equipment('Topple'),
})

export const vex = create({
  name: 'Vex',
  category: 'weaponMastery',
  summary: [
    'When you hit and deal damage, you have ',
    refs.rules.advantage,
    ' on your next attack roll against that creature before the end of your next turn.',
  ],
  source: equipment('Vex'),
})
