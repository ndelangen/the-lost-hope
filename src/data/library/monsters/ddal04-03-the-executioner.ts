import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createPublicationMonsters } from '#/definitions/library.ts'

const { rules } = campaignRefs

export default createPublicationMonsters({
  publication: refs.publications.ddal04_03_the_executioner,
  monsters: {
    wererat: {
      name: 'Wererat',
      reprintedIn: [
        refs.publications.monster_manual_2014,
        refs.publications.monster_manual_2024,
        refs.publications.srd_5_1,
      ],
      tags: ['human', 'shapechanger'],
      alignment: 'lawful evil',
      languages: ["Common (can't speak in rat form)"],
      stats: {
        size: 'medium',
        type: 'humanoid',
        cr: '2',
        ac: 12,
        hitDice: '6d8',
        speed: { walk: 30 },
        scores: { str: 10, dex: 15, con: 12, int: 11, wis: 10, cha: 8 },
        skills: { perception: 'proficient', stealth: 'proficient' },
        nonmagicalExcept: 'silvered',
        nonmagicalImmunities: [rules.bludgeoning, rules.piercing, rules.slashing],
        abilities: [
          {
            key: 'shapechanger',
            name: 'Shapechanger',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              "The wererat can use its action to polymorph into a rat-humanoid hybrid or into a giant rat, or back into its true form, which is humanoid. Its statistics, other than its size, are the same in each form. Any equipment it is wearing or carrying isn't transformed. It reverts to its true form if it dies.",
            ],
          },
          {
            key: 'keen-smell',
            name: 'Keen Smell',
            timing: 'trait',
            icon: 'gi/GiNoseSide',
            text: ['The were rat has advantage on Wisdom (Perception) checks that rely on smell.'],
          },
          {
            key: 'multiattack-human-or-hybrid-form-only',
            name: 'Multiattack (Human or Hybrid Form Only)',
            timing: 'action',
            icon: 'gi/GiPaw',
            text: [
              'The wereraven makes two weapon attacks, one of which can be with its hand crossbow.',
            ],
          },
          {
            key: 'beak-raven-or-hybrid-form-only',
            name: 'Beak (Raven or Hybrid Form Only)',
            timing: 'action',
            icon: 'gi/GiRaven',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'dex',
              reach: 5,
              damage: [{ dice: '1d4', type: rules.piercing, addModifier: true }],
            },
            text: [
              'In hybrid form. If the target is a humanoid, it must succeed on a ',
              { dc: 'str', save: 'con' },
              ' Constitution saving throw or be cursed with ',
              { effect: 'wereraven-lycanthropy' },
              '.',
            ],
            effects: [
              {
                key: 'wereraven-lycanthropy',
                name: 'Wereraven lycanthropy',
                lands: { on: 'save', save: 'con', dc: 'str' },
                text: ['Cursed with wereraven lycanthropy.'],
                lasts: { kind: 'until-removed' },
              },
            ],
          },
          {
            key: 'shortsword-humanoid-or-hybrid-form-only',
            name: 'Shortsword (Humanoid or Hybrid Form Only)',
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
        ],
      },
    },
    wight_laszlo: {
      name: 'Wight (Laszlo)',
      alignment: 'neutral evil',
      languages: ['the languages it knew in life'],
      stats: {
        size: 'medium',
        type: 'undead',
        cr: '3',
        ac: 14,
        armor: 'studded leather',
        hitDice: '6d8',
        speed: { walk: 30 },
        scores: { str: 15, dex: 14, con: 16, int: 10, wis: 13, cha: 15 },
        skills: { perception: 'proficient', stealth: 'proficient' },
        senses: { darkvision: 60 },
        nonmagicalExcept: 'silvered',
        damageResistances: [rules.necrotic],
        damageImmunities: [rules.poison],
        conditionImmunities: [rules.exhaustion, rules.poisoned],
        nonmagicalResistances: [rules.bludgeoning, rules.piercing, rules.slashing],
        abilities: [
          {
            key: 'sunlight-sensitivity',
            name: 'Sunlight Sensitivity',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'While in sunlight, the wight has disadvantage on attack rolls, as well as on Wisdom (Perception) checks that rely on sight.',
            ],
          },
          {
            key: 'multiattack',
            name: 'Multiattack',
            timing: 'action',
            icon: 'gi/GiPaw',
            text: [
              'The wight makes two longsword attacks or two longbow attacks. It can use its ',
              { ability: 'life-drain' },
              ' in place of one longsword attack.',
            ],
          },
          {
            key: 'life-drain',
            name: 'Life Drain',
            timing: 'action',
            icon: 'lucide/Target',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              damage: [{ dice: '1d6', type: rules.necrotic, addModifier: true }],
            },
            text: [
              'The target must succeed on a ',
              { dc: 'con' },
              ' Constitution saving throw or ',
              { effect: 'life-drain-max' },
              ". A humanoid slain by this attack rises 24 hours later as a zombie under the wight's control, unless the humanoid is restored to life or its body is destroyed. The wight can have no more than twelve zombies under its control at one time.",
            ],
            effects: [
              {
                key: 'life-drain-max',
                name: 'Hit point maximum reduced',
                lands: { on: 'save', save: 'con', dc: 'con' },
                text: [
                  'its hit point maximum is reduced by an amount equal to the damage taken. This reduction lasts until the target finishes a long rest. The target dies if this effect reduces its hit point maximum to 0.',
                ],
                lasts: { kind: 'until', text: ['the target finishes a long rest'] },
              },
            ],
          },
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
            key: 'longbow',
            name: 'Longbow',
            timing: 'action',
            icon: 'gi/GiCrossbow',
            intent: 'damage',
            attack: {
              kind: 'ranged',
              ability: 'str',
              range: [150, 600],
              damage: [{ dice: '1d8', type: rules.piercing, addModifier: true }],
            },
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
        cr: '1/4',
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
