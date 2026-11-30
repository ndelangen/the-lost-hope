import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createPublicationMonsters } from '#/definitions/library.ts'

const { rules } = campaignRefs

export default createPublicationMonsters({
  publication: refs.publications.ddex2_03_the_drowned_tower,
  monsters: {
    crushing_wave_reaver: {
      name: 'Crushing Wave Reaver',
      reprintedIn: [
        refs.publications.princes_of_the_apocalypse,
        refs.publications.princes_of_the_apocalypse_d_d_encounters,
      ],
      tags: ['human'],
      alignment: 'neutral evil',
      languages: ['Common'],
      appearance: [
        [
          "A sea raider with a shield made from a giant crab shell and a sword edged with shark's teeth.",
        ],
      ],
      lore: [
        [
          "Reavers are the cult's rank-and-file, vicious sea raiders, many of them former pirates, who still crave blood and loot. They understand the worth of surprise and strike suddenly from hiding where they can. They are devoted to the priests but usually retreat rather than die if there is a way out.",
        ],
        ['Sources: ', 'DDEX2-03 - The Drowned Tower'],
      ],
      habitats: ['Coastal'],
      stats: {
        size: 'medium',
        type: 'humanoid',
        cr: '1/2',
        ac: 14,
        armor: 'shield',
        hitDice: '4d8',
        speed: { walk: 30 },
        scores: { str: 15, dex: 14, con: 13, int: 10, wis: 11, cha: 8 },
        skills: { athletics: 'proficient', stealth: 'proficient' },
        abilities: [
          {
            key: 'sharktoothed-longsword',
            name: 'Sharktoothed Longsword',
            timing: 'action',
            icon: 'gi/GiBroadsword',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              twoHanded: [{ dice: '1d10', type: rules.slashing, addModifier: true }],
              damage: [{ dice: '1d8', type: rules.slashing, addModifier: true }],
            },
            text: [
              'Against a target is wearing no armor, the reaver deals an extra die of damage with this sword.',
            ],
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
              damage: [{ dice: '1d6', type: rules.piercing, addModifier: true }],
            },
          },
        ],
      },
    },
    water_elemental: {
      name: 'Water Elemental',
      alignment: 'neutral',
      languages: ['Aquan'],
      stats: {
        size: 'large',
        type: 'elemental',
        cr: '5',
        ac: 14,
        armor: 'natural armor',
        hitDice: '12d10',
        speed: { walk: 30, swim: 90 },
        scores: { str: 18, dex: 14, con: 18, int: 5, wis: 10, cha: 8 },
        senses: { darkvision: 60 },
        damageResistances: [rules.acid],
        damageImmunities: [rules.poison],
        conditionImmunities: [
          rules.exhaustion,
          rules.grappled,
          rules.paralyzed,
          rules.petrified,
          rules.poisoned,
          rules.prone,
          rules.restrained,
          rules.unconscious,
        ],
        nonmagicalResistances: [rules.bludgeoning, rules.piercing, rules.slashing],
        abilities: [
          {
            key: 'water-form',
            name: 'Water Form',
            timing: 'trait',
            icon: 'gi/GiWaterSplash',
            text: [
              'The elemental can enter a hostile creature’s space and stop there. It can move through a space as narrow as 1 inch wide without squeezing.',
            ],
          },
          {
            key: 'freeze',
            name: 'Freeze',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'If the elemental takes cold damage, it partially freezes; its speed is reduced by 20 feet until the end of its next turn.',
            ],
          },
          {
            key: 'multiattack',
            name: 'Multiattack',
            timing: 'action',
            icon: 'gi/GiPaw',
            text: ['The elemental makes two slam attacks.'],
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
              damage: [{ dice: '2d8', type: rules.bludgeoning, addModifier: true }],
            },
          },
          {
            key: 'whelm',
            name: 'Whelm',
            timing: 'action',
            icon: 'gi/GiMagicSwirl',
            text: [
              'Each creature in the elemental’s space must make a ',
              { dc: 'str' },
              ' Strength saving throw. On a failure, a target takes ',
              { roll: '2d8', mod: 'str' },
              ' bludgeoning damage. If it is Large or smaller, it is also ',
              rules.grappled,
              ' (escape DC 14). Until this grapple ends, the target is ',
              rules.restrained,
              ' and unable to breathe unless it can breathe water. If the saving throw is successful, the target is pushed out of the elemental’s space. The elemental can grapple one Large creature or up to two Medium or smaller creatures at one time. At the start of each of the elemental’s turns, each target ',
              rules.grappled,
              ' by it takes ',
              { roll: '2d8', mod: 'str' },
              ' bludgeoning damage. A creature within 5 feet of the elemental can pull a creature or object out of it by taking an action to make a ',
              { dc: 'str', printed: 14 },
              ' Strength and succeeding.',
            ],
            uses: 1,
            recharge: 'Recharge 4–6',
          },
        ],
      },
    },
  },
})
