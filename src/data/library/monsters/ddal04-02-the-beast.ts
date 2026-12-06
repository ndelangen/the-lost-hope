import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createPublicationMonsters } from '#/definitions/library.ts'

const { rules } = campaignRefs

export default createPublicationMonsters({
  publication: refs.publications.ddal04_02_the_beast,
  monsters: {
    blood_hawk: {
      name: 'Blood Hawk',
      reprintedIn: [refs.publications.ddal04_03_the_executioner],
      page: 27,
      alignment: 'unaligned',
      languages: [],
      habitats: ['Forest', 'Quivering Forest'],
      appearance: [['A rust-red hawk with a hooked beak, cream underparts and a banded tail.']],
      tableNotes: [
        [
          'Print note: The printed feature heading reads Keen Hearing and Smell. The rule grants advantage on sight checks.',
        ],
        [
          'Encounter: Six blood hawks nest in hardy maples. They do not pursue when the party retreats more than 50 ft. from the tree. Very weak and weak parties face four. Against a strong party the wind imposes disadvantage on ranged weapon attacks. A very strong party also faces two additional hawks.',
        ],
      ],
      stats: {
        size: 'small',
        type: 'beast',
        cr: '1/8',
        ac: 12,
        hitDice: '2d6',
        speed: { walk: 10, fly: 60 },
        scores: { str: 6, dex: 14, con: 10, int: 3, wis: 14, cha: 5 },
        skills: { perception: 'proficient' },
        abilities: [
          {
            key: 'keen-hearing-and-smell',
            name: 'Keen Hearing and Smell',
            timing: 'trait',
            icon: 'gi/GiHumanEar',
            text: ['The hawk has advantage on Wisdom (Perception) checks that rely on sight.'],
          },
          {
            key: 'pack-tactics',
            name: 'Pack Tactics',
            timing: 'trait',
            icon: 'lucide/UsersRound',
            text: [
              'The hawk has advantage on an attack roll against a creature if an ally within 5 ft. of that creature is free of the ',
              rules.incapacitated,
              ' condition.',
            ],
            effects: [],
          },
          {
            key: 'beak',
            name: 'Beak',
            timing: 'action',
            icon: 'gi/GiRaven',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'dex',
              reach: 5,
              damage: [{ dice: '1d4', type: rules.piercing, addModifier: true }],
            },
          },
        ],
      },
    },
    dire_wolf: {
      name: 'Dire Wolf',
      page: 29,
      alignment: 'unaligned',
      languages: [],
      habitats: ['Forest', 'Wolf den', 'Quivering Forest'],
      appearance: [['A large wolf with a heavy build, coarse gray fur and a broad muzzle.']],
      tableNotes: [
        [
          'Encounter: The wolf and Alina flank characters who look vulnerable or poorly armored. The very weak and weak encounter variants change the wolf roster on p. 22.',
        ],
      ],
      stats: {
        size: 'large',
        type: 'beast',
        cr: '1',
        ac: 14,
        armor: 'natural armor',
        hitDice: '5d10',
        speed: { walk: 50 },
        scores: { str: 17, dex: 15, con: 15, int: 3, wis: 12, cha: 7 },
        skills: { perception: 'proficient', stealth: 'proficient' },
        abilities: [
          {
            key: 'keen-hearing-and-smell',
            name: 'Keen Hearing and Smell',
            timing: 'trait',
            icon: 'gi/GiHumanEar',
            text: [
              'The wolf has advantage on Wisdom (Perception) checks that rely on sight or smell.',
            ],
          },
          {
            key: 'pack-tactics',
            name: 'Pack Tactics',
            timing: 'trait',
            icon: 'lucide/UsersRound',
            text: [
              'The wolf has advantage on an attack roll against a creature if one of its allies is within 5 ft. of that creature and the ally is free of the ',
              rules.incapacitated,
              ' condition. The printed line names a vulture’s ally. This summary reads that reference as the wolf’s ally.',
            ],
            effects: [],
          },
          {
            key: 'bite',
            name: 'Bite',
            timing: 'action',
            icon: 'gi/GiFangs',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'dex',
              reach: 5,
              damage: [{ dice: '2d6', type: rules.piercing, addModifier: true, printedBonus: 3 }],
            },
            text: [
              'A creature hit must pass a ',
              { dc: 'str' },
              ' Strength save or fall ',
              { effect: 'bite-prone' },
              '.',
            ],
            effects: [
              {
                key: 'bite-prone',
                name: 'Knocked prone',
                lands: { on: 'save', save: 'str', dc: 'str' },
                conditions: [rules.prone],
                lasts: { kind: 'until-removed' },
              },
            ],
          },
        ],
      },
    },
    zombie: {
      name: 'Zombie',
      alignment: 'neutral evil',
      languages: ['Common', 'Draconic'],
      stats: {
        size: 'medium',
        type: 'undead',
        cr: '1/2',
        ac: 8,
        hitDice: '3d8',
        speed: { walk: 20 },
        scores: { str: 13, dex: 6, con: 16, int: 3, wis: 6, cha: 5 },
        saves: { wis: 'proficient' },
        senses: { darkvision: 60 },
        damageImmunities: [rules.poison],
        conditionImmunities: [rules.poisoned],
        abilities: [
          {
            key: 'undead-fortitude',
            name: 'Undead Fortitude',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'If damage reduces the zombie to 0 hit points, it must make a Constitution saving throw with a DC of 5 + the damage taken, unless the damage is radiant or from a critical hit. On a success, the zombie drops to 1 hit point instead.',
            ],
          },
          {
            key: 'slam',
            name: 'Slam',
            timing: 'action',
            icon: 'gi/GiFist',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              damage: [{ dice: '1d6', type: rules.bludgeoning, addModifier: true }],
            },
          },
        ],
      },
    },
  },
})
