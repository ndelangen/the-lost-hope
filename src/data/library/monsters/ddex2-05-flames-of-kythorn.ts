import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createPublicationMonsters } from '#/definitions/library.ts'

const { rules } = campaignRefs

export default createPublicationMonsters({
  publication: refs.publications.ddex2_05_flames_of_kythorn,
  monsters: {
    commoner: {
      name: 'Commoner',
      reprintedIn: [
        refs.publications.basic_rules_2018,
        refs.publications.ddep2_mulmaster_undone_v2,
        refs.publications.hoard_of_the_dragon_queen_online_supplement,
        refs.publications.rise_of_tiamat_online_supplement,
      ],
      tags: ['any race'],
      alignment: 'any alignment',
      languages: ['any one language (usually Common)'],
      stats: {
        size: 'medium',
        type: 'humanoid',
        cr: '0',
        ac: 10,
        hitDice: '1d8',
        speed: { walk: 30 },
        scores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
        abilities: [
          {
            key: 'club',
            name: 'Club',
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
  },
})
