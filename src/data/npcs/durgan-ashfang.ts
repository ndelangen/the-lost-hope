import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Durgan Ashfang',
  avatar: '/assets/npcs/durgan-ashfang-portrait.webp',
  species: 'Orc',
  secretMemberships: [
    { organization: refs.organizations.the_eyeless_hand, status: 'former', rank: 'Dust-Lost' },
  ],
  background: [
    [
      'A small orc paladin of the ',
      refs.organizations.church_of_gruumsh,
      ' who served in the squad of ',
      refs.npcs.sergeant_collins,
      '. ',
      refs.organizations.the_eyeless_hand,
      ' dosed him with Arcane Dust until he lost his memories and used him as muscle aboard ',
      refs.vehicles.ride_the_lightning,
      '.',
    ],
  ],
  stats: {
    size: 'medium',
    type: 'humanoid',
    cr: '1/2',
    ac: 18,
    armor: 'chain mail, shield',
    hitDice: '2d8',
    speed: { walk: 30 },
    scores: { str: 16, dex: 10, con: 14, int: 9, wis: 11, cha: 14 },
    saves: { wis: 'proficient', cha: 'proficient' },
    skills: { athletics: 'proficient', intimidation: 'proficient' },
    senses: { darkvision: 120 },
    abilities: [
      {
        key: 'relentless-endurance',
        name: 'Relentless Endurance',
        timing: 'trait',
        icon: 'gi/GiKneeling',
        text: [
          'When he drops to 0 ',
          refs.rules.hit_points,
          ' but is not killed outright, he drops to 1 instead.',
        ],
        uses: 1,
        recharge: 'Long rest',
      },
      {
        key: 'warhammer',
        name: 'Warhammer',
        timing: 'action',
        icon: 'gi/GiWarhammer',
        intent: 'damage',
        attack: {
          kind: 'melee',
          ability: 'str',
          damage: [{ dice: '1d8', type: refs.rules.bludgeoning, addModifier: true }],
        },
      },
      {
        key: 'lay-on-hands',
        name: 'Lay on Hands',
        timing: 'bonus action',
        icon: 'gi/GiHealing',
        intent: 'healing',
        text: [
          'He touches himself or an ally within 5 ft. and restores 5 ',
          refs.rules.hit_points,
          '.',
        ],
        uses: 1,
        recharge: 'Long rest',
      },
      {
        key: 'shield-the-squad',
        name: 'Shield the Squad',
        timing: 'reaction',
        icon: 'lucide/Shield',
        text: [
          'When a creature he can see attacks an ally within 5 ft. of him, he imposes ',
          refs.rules.disadvantage,
          ' on the attack roll. An old squad habit the dust never took.',
        ],
      },
    ],
    source: {
      adaptedFrom: ['srd-2024_guard'],
      changes:
        'A small orc, a level 1 paladin on Arcane Dust: chain mail and shield, a warhammer, Lay on Hands (a 5-point pool), Relentless Endurance, and a Protection-style reaction left over from his squad days.',
    },
  },
})
