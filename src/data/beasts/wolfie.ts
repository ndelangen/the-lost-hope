import { refs } from '#/data/generated/refs.ts'
import { create as createBeast } from '#/definitions/beast.ts'

export default createBeast({
  name: 'Wolfie',
  additionalPortraits: [
    { url: '/assets/beasts/wolfie-upright.webp', description: 'Wolfie in his upright form' },
  ],
  avatar: '/assets/npcs/wolfie.webp',
  species: 'Dire wolf in a humanoid form',
  notes: [
    ['One of two pups taken from the stables of ', refs.npcs.lord_malachar, ' by the party.'],
    [
      'The companion of ',
      refs.pcs.cassian_veyl,
      '. He has no home of his own: wherever Cassian is, Wolfie tends to be with him, unless he is stationed somewhere for a while.',
    ],
  ],
  stats: {
    size: 'medium',
    type: 'monstrosity',
    cr: '2',
    ac: 14,
    armor: 'natural armor',
    hitDice: '6d8',
    speed: { walk: 40 },
    scores: { str: 16, dex: 15, con: 15, int: 8, wis: 12, cha: 9 },
    skills: { perception: 'expert', stealth: 'proficient', athletics: 'proficient' },
    senses: { darkvision: 60 },
    abilities: [
      {
        key: 'keen-nose',
        name: 'Keen Nose',
        timing: 'trait',
        icon: 'gi/GiNoseSide',
        text: [refs.rules.advantage, ' on Wisdom (Perception) checks that rely on smell.'],
      },
      {
        key: 'pack-tactics',
        name: 'Pack Tactics',
        timing: 'trait',
        icon: 'lucide/UsersRound',
        text: [
          refs.rules.advantage,
          ' on an attack roll against a creature if at least one ally is within 5 ft. of it and not ',
          refs.rules.incapacitated,
          '.',
        ],
        effects: [],
      },
      {
        key: 'multiattack',
        name: 'Multiattack',
        timing: 'action',
        icon: 'gi/GiPowerLightning',
        intent: 'damage',
        text: ['One ', { ability: 'bite' }, ' and one ', { ability: 'claw' }, '.'],
      },
      {
        key: 'bite',
        name: 'Bite',
        timing: 'action',
        icon: 'gi/GiFangs',
        intent: 'damage',
        attack: {
          kind: 'melee',
          ability: 'str',
          damage: [{ dice: '1d10', type: refs.rules.piercing, addModifier: true }],
        },
        text: ['If the target is Medium or smaller, it ', 'is ', { effect: 'prone' }, '.'],
        effects: [
          {
            key: 'prone',
            name: 'Prone',
            lands: { on: 'hit' },
            conditions: [refs.rules.prone],
            lasts: { kind: 'until-removed' },
          },
        ],
      },
      {
        key: 'claw',
        name: 'Claw',
        timing: 'action',
        icon: 'gi/GiClaws',
        intent: 'damage',
        attack: {
          kind: 'melee',
          ability: 'dex',
          damage: [{ dice: '1d6', type: refs.rules.slashing, addModifier: true }],
        },
      },
      {
        key: 'pounce',
        name: 'Pounce',
        timing: 'bonus action',
        icon: 'gi/GiPaw',
        intent: 'damage',
        text: [
          'Moves up to ',
          { speed: 'walk', times: 0.5 },
          ' straight toward a creature without provoking an ',
          refs.rules.opportunity_attack,
          ', then makes one ',
          { ability: 'bite' },
          '.',
        ],
        uses: 1,
        recharge: 'Short or long rest',
      },
      {
        key: 'guard-my-handler',
        name: 'Guard My Handler',
        timing: 'reaction',
        icon: 'lucide/Shield',
        intent: 'damage',
        text: [
          'When a creature Wolfie can see hits his handler within 5 ft. of him, he makes one ',
          { ability: 'bite' },
          ' against that creature.',
        ],
      },
    ],
    source: {
      adaptedFrom: ['srd-2024_dire-wolf', 'srd-2024_werewolf'],
      changes:
        'Dire wolf bite and senses on an upright Medium body, with werewolf-style claws and multiattack. Pounce and the handler reaction are new. Tuned to CR 2 as a companion for a level 5 party.',
    },
  },
})
