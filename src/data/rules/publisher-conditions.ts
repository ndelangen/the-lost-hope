import { refs } from '#/data/generated/refs.ts'
import { create } from '#/definitions/rule.ts'

// Conditions third-party books add for their own creatures. Named with their book where the
// same word means something else elsewhere, and never offered as one of the core conditions.

export const dazed_mcdm = create({
  name: 'Dazed (MCDM)',
  category: 'publisherCondition',
  summary: [
    'From Flee, Mortals!: on its turn the creature can only move, take an action, or take a ',
    refs.rules.bonus_action,
    ', one of the three. Becoming dazed on its own turn ends that turn.',
  ],
})

export const flanked_mcdm = create({
  name: 'Flanked (MCDM)',
  category: 'publisherCondition',
  summary: [
    'From Flee, Mortals!: with the optional flanking rules, a creature immune to it can never be flanked.',
  ],
})

export const contamination = create({
  name: 'Contamination',
  category: 'publisherCondition',
  summary: [
    'From Drakkenheim: levels gained from delerium and its haze. They add up, and enough of them bring mutations and finally a monstrous transformation.',
  ],
})

export const burning_drakkenheim = create({
  name: 'Burning (Drakkenheim)',
  category: 'publisherCondition',
  summary: [
    'From Drakkenheim: the creature is on fire or covered in acid and takes the damage the condition names at the end of each of its turns.',
  ],
})

export const weakened_drakkenheim = create({
  name: 'Weakened (Drakkenheim)',
  category: 'publisherCondition',
  summary: ['From Drakkenheim: the creature deals half damage with weapon attacks and spells.'],
})
