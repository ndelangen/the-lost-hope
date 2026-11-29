import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createPublicationMonsters } from '#/definitions/library.ts'

const { rules } = campaignRefs

export default createPublicationMonsters({
  publication: refs.publications.baker_s_doesn_t,
  monsters: {
    bubba_wugga: {
      name: 'Bubba Wugga',
      alignment: 'chaotic evil',
      languages: ['Common', 'Elvish'],
      habitats: [
        'arctic',
        'desert',
        'forest',
        'grassland',
        'hill',
        'mountain',
        'swamp',
        'underdark',
      ],
      stats: {
        size: 'large',
        type: 'construct',
        cr: '2',
        ac: 11,
        hitDice: '8d10',
        speed: { walk: 40 },
        scores: { str: 19, dex: 8, con: 16, int: 5, wis: 7, cha: 7 },
        senses: { darkvision: 60 },
        abilities: [
          {
            key: 'greatclub',
            name: 'Greatclub',
            timing: 'action',
            icon: 'gi/GiSpikedBat',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              damage: [{ dice: '2d8', type: rules.bludgeoning, addModifier: true }],
            },
          },
          {
            key: 'javelin',
            name: 'Javelin',
            timing: 'action',
            icon: 'gi/GiThrownDaggers',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              thrown: [30, 120],
              damage: [{ dice: '2d6', type: rules.piercing, addModifier: true }],
            },
          },
        ],
      },
    },
  },
})
