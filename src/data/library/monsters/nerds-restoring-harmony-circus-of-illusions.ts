import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createPublicationMonsters } from '#/definitions/library.ts'

const { rules } = campaignRefs

export default createPublicationMonsters({
  publication: refs.publications.nerds_restoring_harmony_circus_of_illusions,
  monsters: {
    clown: {
      name: 'Clown',
      tags: ['any race'],
      alignment: 'any alignment',
      languages: ['Common'],
      stats: {
        size: 'medium',
        type: 'humanoid',
        cr: '1/8',
        ac: 13,
        armor: 'puffy shirt',
        hitDice: '2d8',
        speed: { walk: 30 },
        scores: { str: 13, dex: 12, con: 12, int: 10, wis: 11, cha: 10 },
        skills: { perception: 'proficient' },
        abilities: [
          {
            key: 'colorful-club',
            name: 'Colorful Club',
            timing: 'action',
            icon: 'gi/GiSpikedBat',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              damage: [{ dice: '1d4', type: rules.bludgeoning, addModifier: true }],
            },
          },
        ],
      },
    },
    imelda: {
      name: 'Imelda',
      tags: ['human'],
      alignment: 'chaotic good',
      languages: ['Common'],
      stats: {
        size: 'medium',
        type: 'humanoid',
        cr: '2',
        ac: 13,
        armor: 'hide armor',
        hitDice: '9d8',
        speed: { walk: 30 },
        scores: { str: 18, dex: 12, con: 12, int: 10, wis: 11, cha: 10 },
        skills: { athletics: 'proficient' },
        abilities: [
          {
            key: 'reckless',
            name: 'Reckless',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'At the start of her turn, Imelda can gain advantage on all melee weapon attack rolls during that turn, but attack rolls against her have advantage until the start of her next turn.',
            ],
          },
          {
            key: 'fist',
            name: 'Fist',
            timing: 'action',
            icon: 'gi/GiFist',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              damage: [{ dice: '1d4', type: rules.bludgeoning, addModifier: true }],
            },
          },
        ],
      },
    },
    magnifico: {
      name: 'Magnifico',
      tags: ['human'],
      alignment: 'chaotic neutral',
      languages: ['Common'],
      stats: {
        size: 'medium',
        type: 'humanoid',
        cr: '1/2',
        ac: 12,
        hitDice: '6d8',
        speed: { walk: 30 },
        scores: { str: 10, dex: 15, con: 10, int: 12, wis: 14, cha: 16 },
        skills: {
          deception: 'proficient',
          insight: 'proficient',
          investigation: 'proficient',
          perception: 'expert',
          persuasion: 'proficient',
          sleight_of_hand: 'expert',
          stealth: 'proficient',
        },
        abilities: [
          {
            key: 'cunning-action',
            name: 'Cunning Action',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'On each of his turns, Magnifico can use a bonus action to take the Dash, Disengage, or Hide action.',
            ],
          },
          {
            key: 'shortsword',
            name: 'Shortsword',
            timing: 'action',
            icon: 'gi/GiBroadsword',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'dex',
              reach: 5,
              damage: [{ dice: '1d6', type: rules.piercing, addModifier: true }],
            },
          },
          {
            key: 'hand-crossbow',
            name: 'Hand Crossbow',
            timing: 'action',
            icon: 'gi/GiCrossbow',
            intent: 'damage',
            attack: {
              kind: 'ranged',
              ability: 'dex',
              range: [30, 120],
              damage: [{ dice: '1d6', type: rules.piercing, addModifier: true }],
            },
          },
        ],
      },
    },
  },
})
