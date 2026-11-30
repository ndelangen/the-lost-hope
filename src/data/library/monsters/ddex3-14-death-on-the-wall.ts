import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createPublicationMonsters } from '#/definitions/library.ts'

const { rules } = campaignRefs

export default createPublicationMonsters({
  publication: refs.publications.ddex3_14_death_on_the_wall,
  monsters: {
    incubus: {
      name: 'Incubus',
      reprintedIn: [refs.publications.monster_manual_2014],
      tags: ['shapechanger'],
      alignment: 'neutral evil',
      languages: ['Abyssal', 'Common', 'Infernal', 'telepathy 60 ft.'],
      stats: {
        size: 'medium',
        type: 'fiend',
        cr: '4',
        ac: 15,
        hitDice: '12d8',
        speed: { walk: 30, fly: 60 },
        scores: { str: 8, dex: 17, con: 13, int: 15, wis: 12, cha: 20 },
        skills: {
          deception: 'expert',
          insight: 'expert',
          perception: 'expert',
          persuasion: 'expert',
          stealth: 'expert',
        },
        senses: { darkvision: 60 },
        damageResistances: [rules.cold, rules.fire, rules.lightning, rules.poison],
        nonmagicalResistances: [rules.bludgeoning, rules.piercing, rules.slashing],
        abilities: [
          {
            key: 'telepathic-bond',
            name: 'Telepathic Bond',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'The fiend ignores the range restriction on its telepathy when communicating with a creature it has ',
              rules.charmed,
              '. The two don’t even need to be on the same plane of existence.',
            ],
            effects: [],
          },
        ],
      },
    },
    red_plume_patrol: {
      name: 'Red Plume patrol',
      tags: ['human'],
      alignment: 'lawful neutral',
      languages: ['Common'],
      stats: {
        size: 'medium',
        type: 'humanoid',
        cr: '1',
        ac: 16,
        armor: 'chain mail',
        hitDice: '5d8',
        speed: { walk: 30 },
        scores: { str: 13, dex: 10, con: 12, int: 10, wis: 11, cha: 10 },
        saves: { str: 'proficient', con: 'proficient' },
        skills: { perception: 'proficient' },
        abilities: [
          {
            key: 'multiattack',
            name: 'Multiattack',
            timing: 'action',
            icon: 'gi/GiPaw',
            text: ['The Red Plume patrol makes two melee attacks.'],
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
              damage: [{ dice: '1d8', type: rules.slashing, addModifier: true }],
            },
          },
          {
            key: 'heavy-crossbow',
            name: 'Heavy Crossbow',
            timing: 'action',
            icon: 'gi/GiCrossbow',
            intent: 'damage',
            attack: {
              kind: 'ranged',
              ability: 'dex',
              range: [100, 400],
              damage: [{ dice: '1d10', type: rules.piercing, addModifier: true }],
            },
          },
          {
            key: 'net',
            name: 'Net',
            timing: 'action',
            icon: 'gi/GiMagicSwirl',
            text: [
              'Ranged weapon attack: ',
              { toHit: 'str' },
              ' to hit',
              ', range 5/15 ft., one creature. Hit: A large or smaller creature hit by a net is ',
              rules.restrained,
              ' until it is freed. A creature can use its action to make a DC 10 Strength check, freeing itself or another creature within its reach on a success. Dealing 5 slashing damage to the net also frees the creature.',
            ],
          },
          {
            key: 'parry',
            name: 'Parry',
            timing: 'reaction',
            icon: 'gi/GiMagicSwirl',
            text: [
              'The Red Plume patrol adds 2 to its AC against one melee attack that would hit it. To do so, the Red Plume patrol must see the attacker and be wielding a melee weapon.',
            ],
          },
        ],
      },
    },
  },
})
