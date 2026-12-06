import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createPublicationMonsters } from '#/definitions/library.ts'

const { rules } = campaignRefs

export default createPublicationMonsters({
  publication: refs.publications.ddex2_01_city_of_danger,
  monsters: {
    quasit: {
      name: 'Quasit',
      reprintedIn: [refs.publications.monster_manual_2014],
      tags: ['demon', 'shapechanger'],
      alignment: 'chaotic evil',
      languages: ['Abyssal', 'Common'],
      stats: {
        size: 'tiny',
        type: 'fiend',
        cr: '1',
        ac: 13,
        hitDice: '3d4',
        speed: { walk: 40 },
        scores: { str: 5, dex: 17, con: 10, int: 7, wis: 10, cha: 10 },
        skills: { stealth: 'proficient' },
        senses: { darkvision: 120 },
        damageResistances: [rules.cold, rules.fire, rules.lightning],
        damageImmunities: [rules.poison],
        conditionImmunities: [rules.poisoned],
        nonmagicalResistances: [rules.bludgeoning, rules.piercing, rules.slashing],
        options: [
          {
            key: 'familiar',
            name: 'Familiar',
            abilities: [
              {
                key: 'familiar',
                name: 'Familiar',
                timing: 'trait',
                icon: 'gi/GiPaw',
                text: [
                  "The quasit can agree to serve a willing master and form a telepathic bond. While within 1 mile of one another, the master can perceive through the quasit's senses. Within 10 ft. of the quasit, the master also benefits from the quasit's ",
                  { ability: 'magic-resistance' },
                  '. The quasit can end its service and break the bond at any time.',
                ],
              },
            ],
          },
        ],
        abilities: [
          {
            key: 'shapechanger',
            name: 'Shapechanger',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'The quasit can use its action to polymorph into a beast form that resembles a bat (speed 10 ft. fly 40 ft.), a centipede (40 ft., climb 40 ft.), or a toad (40 ft., swim 40 ft.), or back into its true form. Its statistics are the same in each form, except for the speed changes noted. Any equipment it is wearing or carrying isn’t transformed. It reverts to its true form if it dies.',
            ],
          },
          {
            key: 'magic-resistance',
            name: 'Magic Resistance',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'The quasit has advantage on saving throws against spells and other magical effects.',
            ],
          },
          {
            key: 'claws-bite-in-beast-form',
            name: 'Claws (Bite in Beast Form)',
            timing: 'action',
            icon: 'gi/GiFangs',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'dex',
              reach: 5,
              printedBonus: 4,
              damage: [{ dice: '1d4', type: rules.piercing, addModifier: true }],
            },
            save: {
              ability: 'con',
              dc: 'con',
              target: { creatures: 1, range: 5, which: 'it hits' },
              onFail: {
                damage: [{ dice: '2d4', type: rules.poison }],
              },
            },
            text: ['Become ', { effect: 'quasit-poison' }, '.'],
            effects: [
              {
                key: 'quasit-poison',
                name: 'Poisoned',
                lands: { on: 'failed-save' },
                conditions: [rules.poisoned],
                lasts: { kind: 'time', amount: '1', unit: 'minute' },
                ends: { repeatSave: ['end-of-turn'] },
              },
            ],
          },
          {
            key: 'scare',
            name: 'Scare',
            timing: 'action',
            icon: 'gi/GiMagicSwirl',
            text: [
              'One creature of the quasit’s choice within 20 feet of it must succeed on a ',
              { dc: 'wis' },
              ' Wisdom saving throw or be ',
              { effect: 'scare-fright' },
              '.',
            ],
            effects: [
              {
                key: 'scare-fright',
                name: 'Frightened',
                lands: { on: 'save', save: 'wis', dc: 'wis' },
                conditions: [rules.frightened],
                text: [
                  'The target can repeat the saving throw at the end of each of its turns, with disadvantage if the quasit is within line of sight, ending the effect on itself on a success.',
                ],
                lasts: { kind: 'time', amount: '1', unit: 'minute' },
              },
            ],
            uses: 1,
            recharge: 'Long rest',
          },
          {
            key: 'invisibility',
            name: 'Invisibility',
            timing: 'action',
            icon: 'gi/GiInvisible',
            text: [
              'The quasit magically turns ',
              rules.invisible,
              ' until it attacks or uses ',
              { ability: 'scare' },
              ', or until its concentration ends (as if concentrating on a spell). Any equipment the quasit wears or carries is ',
              rules.invisible,
              ' with it.',
            ],
            effects: [],
          },
        ],
      },
    },
  },
})
