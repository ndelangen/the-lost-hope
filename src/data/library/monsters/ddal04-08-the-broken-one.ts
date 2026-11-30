import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createPublicationMonsters } from '#/definitions/library.ts'

const { rules } = campaignRefs

export default createPublicationMonsters({
  publication: refs.publications.ddal04_08_the_broken_one,
  monsters: {
    eugen_adi: {
      name: 'Eugen Adi',
      tags: ['human'],
      alignment: 'neutral evil',
      languages: ['Common'],
      stats: {
        size: 'medium',
        type: 'humanoid',
        cr: '7',
        ac: 17,
        armor: 'half plate armor',
        hitDice: '20d8',
        printed: {
          passivePerception: 15,
          saves: { str: 7, wis: 5 },
          skills: { athletics: 7, deception: 7, intimidation: 7, stealth: 6 },
        },
        speed: { walk: 45 },
        scores: { str: 16, dex: 14, con: 17, int: 13, wis: 12, cha: 16 },
        senses: { darkvision: 120 },
        damageResistances: [rules.cold, rules.necrotic],
        damageImmunities: [rules.poison],
        conditionImmunities: [rules.frightened, rules.poisoned],
        nonmagicalResistances: [rules.bludgeoning, rules.piercing, rules.slashing],
        abilities: [
          {
            key: 'ravenous-curse',
            name: 'Ravenous Curse',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              "Luca's power comes from the curse he bears. If the curse is removed (such as by remove curse) Eugen’s speed is reduced to 30 ft., and he loses his damage resistances and his consuming bite and retched spittle abilities.",
            ],
          },
          {
            key: 'ravenous-tenacity',
            name: 'Ravenous Tenacity',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: ['Eugen has advantage on all Dexterity and Wisdom saving throws.'],
          },
          {
            key: 'multiattack',
            name: 'Multiattack',
            timing: 'action',
            icon: 'gi/GiPaw',
            text: ['Eugen makes two attacks with his longsword.'],
          },
          {
            key: 'longsword',
            name: 'Longsword',
            timing: 'action',
            icon: 'gi/GiBroadsword',
            intent: 'damage',
            attack: {
              kind: 'ranged',
              ability: 'str',
              range: [5, 5],
              printedBonus: 7,
              damage: [{ dice: '1d8', type: rules.slashing, addModifier: true }],
            },
            text: [
              'Or ',
              { roll: '1d10', mod: 'str' },
              ' slashing damage if used with two hands to make an attack.',
            ],
          },
          {
            key: 'consuming-bite-recharges-5-6',
            name: 'Consuming Bite (Recharges 5-6)',
            timing: 'action',
            icon: 'gi/GiFangs',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              printedBonus: 7,
              damage: [{ dice: '1d6', type: rules.piercing, addModifier: true }],
            },
            text: [
              { roll: '6d6' },
              ' necrotic damage. Eugen regains hit points equal to the necrotic damage dealt by this attack.',
            ],
          },
        ],
      },
    },
    frederick_mastiff: {
      name: 'Frederick (Mastiff)',
      alignment: 'unaligned',
      languages: [],
      habitats: ['Orașnou', 'Village'],
      appearance: [
        ['A hefty tricolor basset hound with short legs, a long body and low-hanging brown ears.'],
      ],
      stats: {
        size: 'medium',
        type: 'beast',
        cr: '1/8',
        ac: 12,
        hitDice: '1d8',
        speed: { walk: 40 },
        scores: { str: 13, dex: 14, con: 12, int: 3, wis: 12, cha: 7 },
        skills: { perception: 'proficient' },
        abilities: [
          {
            key: 'keen-smell',
            name: 'Keen Smell',
            timing: 'trait',
            icon: 'gi/GiNoseSide',
            text: ['The mastiff has advantage on Wisdom (Perception) checks that rely on smell.'],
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
              damage: [{ dice: '1d6', type: rules.piercing, addModifier: true }],
            },
            text: [
              'If the target is a creature, it must succeed on a ',
              { dc: 'str' },
              ' Strength saving throw or be ',
              { effect: 'knocked-prone' },
              '. ersonal use only.',
            ],
            effects: [
              {
                key: 'knocked-prone',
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
  },
})
