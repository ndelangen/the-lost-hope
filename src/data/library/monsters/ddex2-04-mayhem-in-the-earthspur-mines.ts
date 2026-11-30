import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createPublicationMonsters } from '#/definitions/library.ts'

const { rules } = campaignRefs

export default createPublicationMonsters({
  publication: refs.publications.ddex2_04_mayhem_in_the_earthspur_mines,
  monsters: {
    boar_pit_fighter: {
      name: 'Boar Pit Fighter',
      tags: ['human'],
      alignment: 'lawful evil',
      languages: ['Common'],
      tableNotes: [
        [
          'The adventure lists 58 HP alongside 15d8 + 45 Hit Dice. Use 58 for the printed fixed total.',
        ],
      ],
      stats: {
        size: 'medium',
        type: 'humanoid',
        cr: '3',
        ac: 15,
        armor: 'studded leather',
        hitDice: '15d8',
        printed: { hitPoints: 58, passivePerception: 13 },
        speed: { walk: 30 },
        scores: { str: 16, dex: 16, con: 14, int: 10, wis: 12, cha: 15 },
        saves: { str: 'proficient', dex: 'proficient' },
        skills: { athletics: 'proficient', intimidation: 'proficient' },
        abilities: [
          {
            key: 'brave',
            name: 'Brave',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'The boar pit fighter has advantage on saving throws against being ',
              rules.frightened,
              '.',
            ],
          },
          {
            key: 'multiattack',
            name: 'Multiattack',
            timing: 'action',
            icon: 'gi/GiPaw',
            text: [
              'The boar pit fighter makes two melee weapon attacks with its chosen weapon. If wielding clawed gauntlets, it can make an extra two attacks.',
            ],
          },
          {
            key: 'pike-goat-head-fighter',
            name: 'Pike (Goat head fighter)',
            timing: 'action',
            icon: 'gi/GiThrownDaggers',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 10,
              damage: [{ dice: '1d10', type: rules.piercing, addModifier: true }],
            },
            text: [
              'If the boar pit gladiator hit when charging the target, they also fall ',
              rules.prone,
              '.',
            ],
          },
          {
            key: 'clawed-gauntlet-lion-head-fighter',
            name: 'Clawed Gauntlet (Lion head fighter)',
            timing: 'action',
            icon: 'gi/GiClaws',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              damage: [{ dice: '1d4', type: rules.slashing, addModifier: true }],
            },
          },
          {
            key: 'burning-maul-dragon-head-fighter',
            name: 'Burning Maul (Dragon head fighter)',
            timing: 'action',
            icon: 'gi/GiWarhammer',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              damage: [{ dice: '2d6', type: rules.bludgeoning, addModifier: true }],
            },
            text: ['Plus 3 fire damage.'],
          },
          {
            key: 'blow-fire',
            name: 'Blow Fire',
            timing: 'action',
            icon: 'gi/GiFlame',
            intent: 'damage',
            save: {
              ability: 'dex',
              dc: 'dex',
              target: { area: { shape: rules.cone, size: 10 } },
              onFail: {
                damage: [{ dice: '4d8', type: rules.fire }],
              },
              onSuccess: 'half',
              printedDc: 15,
            },
            text: [
              'The boar pit fighter spits a mouthful of oil over the burning maul, exhaling fire in a 10-foot cone. ful save.',
            ],
            uses: 1,
            recharge: 'Recharge 6, dragon head fighter',
          },
        ],
      },
    },
    miner: {
      name: 'Miner',
      tags: ['human'],
      alignment: 'neutral',
      languages: ['Common'],
      stats: {
        size: 'medium',
        type: 'humanoid',
        cr: '1/8',
        ac: 12,
        armor: 'leather armor',
        hitDice: '2d8',
        speed: { walk: 30 },
        scores: { str: 13, dex: 12, con: 12, int: 10, wis: 10, cha: 10 },
        skills: { perception: 'proficient' },
        abilities: [
          {
            key: 'pick',
            name: 'Pick',
            timing: 'action',
            icon: 'lucide/Target',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              damage: [{ dice: '1d6', type: rules.piercing, addModifier: true }],
            },
          },
        ],
      },
    },
    the_stone_dwarf: {
      name: 'The Stone Dwarf',
      tags: ['dwarf'],
      alignment: 'neutral',
      languages: ['Common', 'Dwarfish'],
      stats: {
        size: 'medium',
        type: 'humanoid',
        cr: '3',
        ac: 15,
        armor: 'natural armor',
        hitDice: '9d8',
        printed: { passivePerception: 13, saves: { str: 5 } },
        speed: { walk: 30 },
        scores: { str: 18, dex: 16, con: 16, int: 10, wis: 12, cha: 15 },
        saves: { dex: 'proficient' },
        skills: { athletics: 'proficient', intimidation: 'proficient' },
        abilities: [
          {
            key: 'brave',
            name: 'Brave',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'The stone dwarf has advantage on saving throws against being ',
              rules.frightened,
              '.',
            ],
          },
          {
            key: 'multiattack',
            name: 'Multiattack',
            timing: 'action',
            icon: 'gi/GiPaw',
            text: ['The stone dwarf makes two hand axe attacks.'],
          },
          {
            key: 'hand-axe',
            name: 'Hand Axe',
            timing: 'action',
            icon: 'gi/GiBattleAxe',
            text: [
              'Melee Weapon Attack: ',
              { toHit: 'str' },
              ' to hit',
              ', reach 5 ft., one target.',
            ],
          },
        ],
      },
    },
  },
})
