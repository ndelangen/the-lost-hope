import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createPublicationMonsters } from '#/definitions/library.ts'

const { rules } = campaignRefs

export default createPublicationMonsters({
  publication: refs.publications.ddex1_13_pool_of_radiance_resurgent,
  monsters: {
    dragonwing: {
      name: 'Dragonwing',
      tags: ['human'],
      alignment: 'neutral evil',
      languages: ['Common', 'Draconic'],
      stats: {
        size: 'medium',
        type: 'humanoid',
        cr: '2',
        ac: 14,
        armor: 'leather armor',
        hitDice: '6d8',
        speed: { walk: 30 },
        scores: { str: 11, dex: 16, con: 13, int: 11, wis: 11, cha: 13 },
        saves: { wis: 'proficient' },
        skills: { deception: 'proficient', stealth: 'proficient' },
        otherDefenses: [
          'Resistances: one of the following: acid, cold, fire, lightning, or poison',
        ],
        abilities: [
          {
            key: 'dragon-fanatic',
            name: 'Dragon Fanatic',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'The dragonwing has advantage on saving throws against being ',
              rules.charmed,
              ' or ',
              rules.frightened,
              '. While the dragonwing can see a dragon or higher-ranking Cult of the Dragon cultist friendly to it, the dragonwing ignores the effects of being ',
              rules.charmed,
              ' or ',
              rules.frightened,
              '.',
            ],
          },
          {
            key: 'fanatical-advantage',
            name: 'Fanatical Advantage',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'Once per turn, if the dragonwing makes a weapon attack with advantage on the attack roll and hits, the target takes an extra ',
              { roll: '2d6' },
              ' damage.',
            ],
          },
          {
            key: 'limited-flight',
            name: 'Limited Flight',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'The dragonwing can use a bonus action to gain a flying speed of 30 feet until the end of its turn.',
            ],
          },
          {
            key: 'pack-tactics',
            name: 'Pack Tactics',
            timing: 'trait',
            icon: 'lucide/UsersRound',
            text: [
              'The dragonwing has advantage on an attack roll against a creature if at least one of the dragonwing’s allies is within 5 feet of the creature and the ally isn’t ',
              rules.incapacitated,
              '.',
            ],
          },
          {
            key: 'multiattack',
            name: 'Multiattack',
            timing: 'action',
            icon: 'gi/GiPaw',
            text: ['The dragonwing attacks twice with its scimitar.'],
          },
          {
            key: 'scimitar',
            name: 'Scimitar',
            timing: 'action',
            icon: 'gi/GiBroadsword',
            text: [
              'Melee Weapon Attack: ',
              { toHit: 'dex' },
              ' to hit',
              ', reach 5 ft., one target.',
            ],
          },
        ],
      },
    },
    saber_toothed_tiger: {
      name: 'Saber-Toothed Tiger',
      alignment: 'unaligned',
      languages: [],
      habitats: ['Dragonspine foothills', 'Rocky hills'],
      appearance: [['A stocky cat with a heavy neck and two long, curved upper canines.']],
      stats: {
        size: 'large',
        type: 'beast',
        cr: '2',
        ac: 12,
        hitDice: '7d10',
        speed: { walk: 40 },
        scores: { str: 18, dex: 14, con: 15, int: 3, wis: 12, cha: 8 },
        skills: { perception: 'proficient', stealth: 'expert' },
        abilities: [
          {
            key: 'keen-smell',
            name: 'Keen Smell',
            timing: 'trait',
            icon: 'gi/GiNoseSide',
            text: ['The tiger has advantage on Wisdom (Perception) checks that rely on smell.'],
          },
          {
            key: 'pounce',
            name: 'Pounce',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'If the tiger moves at least 20 feet straight toward a creature and then hits it with a claw attack on the same turn, that target must succeed on a ',
              { dc: 'str' },
              ' Strength saving throw or be knocked ',
              rules.prone,
              '. If the target is ',
              rules.prone,
              ', the tiger can make one bite attack against it as a bonus action.',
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
              damage: [{ dice: '1d10', type: rules.piercing, addModifier: true, printedBonus: 5 }],
            },
          },
          {
            key: 'claw',
            name: 'Claw',
            timing: 'action',
            icon: 'gi/GiClaws',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              damage: [{ dice: '2d6', type: rules.slashing, addModifier: true, printedBonus: 5 }],
            },
          },
        ],
      },
    },
  },
})
