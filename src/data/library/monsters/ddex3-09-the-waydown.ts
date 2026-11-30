import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createPublicationMonsters } from '#/definitions/library.ts'

const { rules } = campaignRefs

export default createPublicationMonsters({
  publication: refs.publications.ddex3_09_the_waydown,
  monsters: {
    guard_dog_wolf: {
      name: 'Guard Dog (Wolf)',
      page: 26,
      alignment: 'unaligned',
      languages: [],
      habitats: ['Urban'],
      appearance: [
        ['A wolf-like guard dog with a thick gray-brown coat, upright ears, and a long muzzle.'],
      ],
      tableNotes: [
        [
          'Encounter notes: Eight guard dogs sleep in a cage. If roused, they bark and howl and draw two nearby Red Plume sergeants after five rounds. The Red Plumes also include a guard dog in each patrol.',
        ],
      ],
      stats: {
        size: 'medium',
        type: 'beast',
        cr: '1/4',
        ac: 13,
        armor: 'natural armor',
        hitDice: '2d8',
        speed: { walk: 40 },
        scores: { str: 12, dex: 15, con: 12, int: 3, wis: 12, cha: 6 },
        skills: { perception: 'proficient', stealth: 'proficient' },
        abilities: [
          {
            key: 'keen-hearing-and-smell',
            name: 'Keen Hearing and Smell',
            timing: 'trait',
            icon: 'gi/GiHumanEar',
            text: [
              'The guard dog has advantage on Wisdom (Perception) checks relying on hearing or smell.',
            ],
          },
          {
            key: 'pack-tactics',
            name: 'Pack Tactics',
            timing: 'trait',
            icon: 'lucide/UsersRound',
            text: [
              'The guard dog has advantage when attacking a creature within 5 ft. of one of its allies, provided that ally is not ',
              rules.incapacitated,
              '.',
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
              damage: [{ dice: '2d4', type: rules.piercing, addModifier: true }],
            },
            text: [
              'If the target is a creature, it must succeed on a ',
              { dc: 'str' },
              ' Strength save or fall ',
              { effect: 'bite-prone' },
              '.',
            ],
            effects: [
              {
                key: 'bite-prone',
                name: 'Prone',
                lands: { on: 'save', save: 'str', dc: 'str' },
                conditions: [rules.prone],
                lasts: { kind: 'until-removed' },
              },
            ],
          },
        ],
      },
    },
    kuo_toa: {
      name: 'Kuo-toa',
      tags: ['kuo-toa'],
      alignment: 'neutral evil',
      languages: ['Undercommon'],
      stats: {
        size: 'medium',
        type: 'humanoid',
        cr: '1/4',
        ac: 13,
        armor: 'natural armor, shield',
        hitDice: '4d8',
        speed: { walk: 30, swim: 30 },
        scores: { str: 13, dex: 10, con: 11, int: 11, wis: 10, cha: 8 },
        skills: { perception: 'expert' },
        senses: { darkvision: 120 },
        abilities: [
          {
            key: 'amphibious',
            name: 'Amphibious',
            timing: 'trait',
            icon: 'gi/GiWaterSplash',
            text: ['The kuo-toa can breathe air and water.'],
          },
          {
            key: 'otherworldly-perception',
            name: 'Otherworldly Perception',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'The kuo-toa can sense the presence of any creature within 30 feet of it that is ',
              rules.invisible,
              ' or on the Ethereal Plane. It can pinpoint such a creature that is moving.',
            ],
          },
          {
            key: 'slippery',
            name: 'Slippery',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'The kuo-toa has advantage on ability checks and saving throws made to escape a grapple.',
            ],
          },
          {
            key: 'sunlight-sensitivity',
            name: 'Sunlight Sensitivity',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'While in sunlight, the kuo-toa has disadvantage on attack rolls, as well as on Wisdom (Perception) checks that rely on sight.',
            ],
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
              reach: 5,
              damage: [{ dice: '1d4', type: rules.piercing, addModifier: true }],
            },
          },
          {
            key: 'spear',
            name: 'Spear',
            timing: 'action',
            icon: 'gi/GiThrownDaggers',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              thrown: [20, 60],
              twoHanded: [{ dice: '1d8', type: rules.piercing, addModifier: true }],
              damage: [{ dice: '1d6', type: rules.piercing, addModifier: true }],
            },
          },
          {
            key: 'net',
            name: 'Net',
            timing: 'action',
            icon: 'gi/GiMagicSwirl',
            text: [
              'Ranged Weapon Attack: ',
              { toHit: 'str' },
              ' to hit',
              ', range 5/15 ft., one Large or smaller creature. Hit: The target is ',
              rules.restrained,
              '. A creature can use its action to make a DC 10 Strength check to free itself or another creature in a net, ending the effect on a success. Dealing 5 slashing damage to the net (AC 10) frees the target without harming it and destroys the net.',
            ],
          },
          {
            key: 'sticky-shield',
            name: 'Sticky Shield',
            timing: 'reaction',
            icon: 'gi/GiMagicSwirl',
            text: [
              'When a creature misses the kuo-toa with a melee weapon attack, the kuo-toa uses its sticky shield to catch the weapon. The attacker must succeed on a ',
              { dc: 'str' },
              ' Strength saving throw, or the weapon becomes stuck to the kuo-toa’s shield. If the weapon’s wielder can’t or won’t let go of the weapon, the wielder is ',
              rules.grappled,
              ' while the weapon is stuck. While stuck, the weapon can’t be used. A creature can pull the weapon free by taking an action to make a DC 11 Strength check and succeeding.',
            ],
          },
        ],
      },
    },
    red_plume_soldier_thug: {
      name: 'Red Plume Soldier (Thug)',
      tags: ['any race'],
      alignment: 'any non-good alignment',
      languages: ['any one language (usually Common)'],
      stats: {
        size: 'medium',
        type: 'humanoid',
        cr: '1/2',
        ac: 15,
        armor: 'chain shirt, shield',
        hitDice: '5d8',
        speed: { walk: 30 },
        scores: { str: 15, dex: 11, con: 14, int: 10, wis: 10, cha: 11 },
        skills: { intimidation: 'proficient' },
        abilities: [
          {
            key: 'pack-tactics',
            name: 'Pack Tactics',
            timing: 'trait',
            icon: 'lucide/UsersRound',
            text: [
              'The thug has advantage on an attack roll against a creature if at least one of the thug’s allies is within 5 feet of the creature and the ally isn’t ',
              rules.incapacitated,
              '.',
            ],
            effects: [],
          },
          {
            key: 'multiattack',
            name: 'Multiattack',
            timing: 'action',
            icon: 'gi/GiPaw',
            text: ['The thug makes two melee attacks.'],
          },
          {
            key: 'mace',
            name: 'Mace',
            timing: 'action',
            icon: 'gi/GiFlangedMace',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              damage: [{ dice: '1d6', type: rules.bludgeoning, addModifier: true }],
            },
          },
          {
            key: 'heavy-crossbow',
            name: 'Heavy Crossbow',
            timing: 'action',
            icon: 'gi/GiCrossbow',
            intent: 'damage',
            attack: {
              kind: 'ranged',
              ability: 'dex',
              range: [100, 400],
              damage: [{ dice: '1d10', type: rules.piercing, addModifier: true }],
            },
          },
        ],
      },
    },
  },
})
