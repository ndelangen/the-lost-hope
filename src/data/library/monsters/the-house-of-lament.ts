import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createPublicationMonsters } from '#/definitions/library.ts'

const { rules } = campaignRefs

export default createPublicationMonsters({
  publication: refs.publications.the_house_of_lament,
  monsters: {
    disciple: {
      name: 'Disciple',
      languages: ['any one language (usually Common)'],
      stats: {
        size: 'medium',
        type: 'humanoid',
        ac: 11,
        armor: 'shield',
        hitDice: '2d8',
        printed: { proficiencyBonus: 2 },
        speed: { walk: 30 },
        scores: { str: 12, dex: 9, con: 10, int: 11, wis: 13, cha: 9 },
        saves: { wis: 'proficient' },
        skills: { perception: 'proficient', religion: 'proficient' },
        abilities: [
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
            key: 'sacred-flame-cantrip',
            name: 'Sacred Flame (Cantrip)',
            timing: 'action',
            icon: 'gi/GiMagicSwirl',
            intent: 'damage',
            save: {
              ability: 'dex',
              dc: 'wis',
              target: { creatures: 1, range: 60 },
              onFail: {
                damage: [{ dice: '1d8', type: rules.radiant }],
              },
            },
            text: [
              'You target one creature you can see within 60 feet of you. The target gains no benefit from cover for this saving throw.',
            ],
          },
          {
            key: 'spellcasting',
            name: 'Spellcasting',
            timing: 'action',
            icon: 'gi/GiWizardStaff',
            text: [
              'You cast one the following cleric spells (spell save ',
              { dc: 'wis' },
              '), using Wisdom as the spellcasting ability: At will: ',
              refs.spells.guidance_srd_5_1,
              ', ',
              refs.spells.sacred_flame_srd_5_1,
              '; 2/day: ',
              refs.spells.cure_wounds_srd_5_1,
            ],
          },
        ],
      },
    },
    sneak: {
      name: 'Sneak',
      languages: ['any one language (usually Common)'],
      stats: {
        size: 'small',
        type: 'humanoid',
        ac: 13,
        armor: 'shield',
        hitDice: '2d6',
        printed: { proficiencyBonus: 2 },
        speed: { walk: 30 },
        scores: { str: 8, dex: 13, con: 12, int: 11, wis: 12, cha: 9 },
        saves: { dex: 'proficient' },
        skills: { sleight_of_hand: 'proficient', stealth: 'proficient' },
        abilities: [
          {
            key: 'dagger',
            name: 'Dagger',
            timing: 'action',
            icon: 'gi/GiThrownDaggers',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'dex',
              reach: 5,
              thrown: [20, 60],
              damage: [{ dice: '1d4', type: rules.piercing, addModifier: true }],
            },
          },
          {
            key: 'disengage',
            name: 'Disengage',
            timing: 'bonus action',
            icon: 'gi/GiMagicSwirl',
            text: ['You take the Disengage action.'],
          },
        ],
      },
    },
    squire: {
      name: 'Squire',
      languages: ['any one language (usually Common)'],
      stats: {
        size: 'medium',
        type: 'humanoid',
        ac: 12,
        armor: 'shield',
        hitDice: '2d8',
        printed: { proficiencyBonus: 2 },
        speed: { walk: 30 },
        scores: { str: 13, dex: 10, con: 12, int: 8, wis: 11, cha: 9 },
        saves: { str: 'proficient' },
        skills: { athletics: 'proficient' },
        abilities: [
          {
            key: 'longsword',
            name: 'Longsword',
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
          },
          {
            key: 'shove',
            name: 'Shove',
            timing: 'bonus action',
            icon: 'gi/GiMagicSwirl',
            text: ['While wielding a shield, you try to shove one creature within 5 feet of you.'],
          },
        ],
      },
    },
  },
})
