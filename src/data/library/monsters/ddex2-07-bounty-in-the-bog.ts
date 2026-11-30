import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createPublicationMonsters } from '#/definitions/library.ts'

const { rules } = campaignRefs

export default createPublicationMonsters({
  publication: refs.publications.ddex2_07_bounty_in_the_bog,
  monsters: {
    bandit_mage: {
      name: 'Bandit Mage',
      tags: ['human'],
      alignment: 'neutral evil',
      languages: ['Common', 'Draconic', 'Dwarvish', 'Elvish'],
      stats: {
        size: 'medium',
        type: 'humanoid',
        cr: '2',
        ac: 12,
        hitDice: '5d8',
        speed: { walk: 30 },
        scores: { str: 9, dex: 14, con: 11, int: 17, wis: 12, cha: 11 },
        saves: { int: 'proficient', wis: 'proficient' },
        skills: { arcana: 'proficient', history: 'proficient' },
        abilities: [
          {
            key: 'spellcasting',
            name: 'Spellcasting',
            timing: 'trait',
            icon: 'gi/GiWizardStaff',
            text: [
              'The red wizard is a 4th-level spellcaster. Its spellcasting ability is Intelligence (spell save ',
              { dc: 'int' },
              ', ',
              { toHit: 'int' },
              ' to hit with spell attacks). The mage has the following wizard spells prepared: Cantrips (at will): ',
              refs.spells.light_srd_5_1,
              ', ',
              refs.spells.mage_hand_srd_5_1,
              ', ',
              refs.spells.shocking_grasp_srd_5_1,
              '; 1st level (4 slots): ',
              refs.spells.charm_person_srd_5_1,
              ', ',
              refs.spells.magic_missile_srd_5_1,
              ', ',
              refs.spells.shield_srd_5_1,
              '; 2nd level (3 slots): ',
              refs.spells.hold_person_srd_5_1,
              ', ',
              refs.spells.invisibility_srd_5_1,
            ],
          },
          {
            key: 'quarterstaff',
            name: 'Quarterstaff',
            timing: 'action',
            icon: 'gi/GiWizardStaff',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              damage: [{ dice: '1d8', type: rules.bludgeoning, addModifier: true }],
            },
          },
        ],
      },
    },
    black_earth_guard: {
      name: 'Black Earth Guard',
      reprintedIn: [refs.publications.princes_of_the_apocalypse],
      tags: ['human'],
      alignment: 'neutral evil',
      languages: ['Common'],
      appearance: [
        [
          'A brutal, heavily armoured thug in special plate made of elemental stone, which falls apart when the guard is killed.',
        ],
      ],
      lore: [
        [
          "The earth cult's fighters serve Ogrémoch, and that loyalty gives them an unnatural resilience against battering blows. They obey the cult's priests and leaders with fanatic zeal and will battle until they drop if told to. Those showing greater promise are turned into burrowsharks.",
        ],
        ['Sources: ', 'DDEX2-07 - Bounty in the Bog'],
      ],
      stats: {
        size: 'medium',
        type: 'humanoid',
        cr: '2',
        ac: 18,
        armor: 'plate',
        hitDice: '6d8',
        speed: { walk: 30 },
        scores: { str: 17, dex: 11, con: 14, int: 10, wis: 10, cha: 9 },
        skills: { intimidation: 'proficient', perception: 'proficient' },
        abilities: [
          {
            key: 'multiattack',
            name: 'Multiattack',
            timing: 'action',
            icon: 'gi/GiPaw',
            text: ['The guard makes two melee attacks.'],
          },
          {
            key: 'morningstar',
            name: 'Morningstar',
            timing: 'action',
            icon: 'gi/GiFlangedMace',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              damage: [{ dice: '1d8', type: rules.piercing, addModifier: true }],
            },
          },
          {
            key: 'unyielding',
            name: 'Unyielding',
            timing: 'reaction',
            icon: 'gi/GiMagicSwirl',
            text: [
              'When the guard is subjected to an effect that would move it, knock it ',
              rules.prone,
              ', or both, it can use its reaction to be neither moved nor knocked ',
              rules.prone,
              '.',
            ],
            effects: [],
          },
        ],
      },
    },
  },
})
