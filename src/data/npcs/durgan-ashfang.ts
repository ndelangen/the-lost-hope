import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Durgan Ashfang',
  avatar: '/assets/npcs/durgan-ashfang-portrait.webp',
  species: 'Orc',
  secretMemberships: [
    { organization: refs.organizations.the_eyeless_hand, status: 'active', rank: 'Dust-Lost' },
  ],
  motivations: [
    [
      'Obey the voice of ',
      refs.npcs.ilsa_corrow,
      ' and follow ',
      refs.npcs.sergeant_collins,
      '. He no longer knows why, or who he was before the dust.',
    ],
  ],
  background: [
    [
      'An orc paladin from the old squad of ',
      refs.pcs.devan,
      ', under the command of ',
      refs.npcs.sergeant_collins,
      ', and ',
      refs.pcs.devan,
      '’s best mate in that life: the connection ',
      refs.pcs.devan,
      ' lost.',
    ],
    [
      'A really small orc, smaller than an average human, and only a level 1 paladin. He was always the special one in the squad. ',
      refs.pcs.devan,
      ' always took care of him and never looked down on him.',
    ],
    [
      'Arcane Dust took his memories first, so he does not recognise ',
      refs.pcs.devan,
      ' at all. ',
      refs.organizations.the_eyeless_hand,
      ' keeps him dosed and uses him as muscle aboard ',
      refs.vehicles.ride_the_lightning,
      '.',
    ],
    [
      'His old self is lost forever. What ',
      refs.pcs.devan,
      ' lost at ',
      refs.npcs.the_fiddler,
      '’s table in ',
      refs.events.n2_e105,
      ' was his bond with Durgan. With that gone and the dust on top, nothing of their old friendship can come back.',
    ],
    [
      'He can still be freed from the dust’s hold. A sincere plea from ',
      refs.pcs.devan,
      ' that re-awakens the connection can break it, but not bring back his memories. He does not remember the friendship, but he feels it: a familiarity with ',
      refs.pcs.devan,
      ' he cannot explain. He chooses to trust him, and they can build it again.',
    ],
    [
      'If he survives, he is meant to go back to where the orcs live, somewhere like ',
      refs.pcs.devan,
      '’s home village, and rebuild his life there. Which place that is has not been decided yet.',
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
