import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createPublicationMonsters } from '#/definitions/library.ts'

const { rules } = campaignRefs

export default createPublicationMonsters({
  publication: refs.publications.sapphire_anniversary_dice_set,
  monsters: {
    adult_sapphire_dragon: {
      name: 'Adult Sapphire Dragon',
      alignment: 'lawful neutral',
      languages: ['telepathy 120 ft'],
      stats: {
        size: 'huge',
        type: 'dragon',
        cr: '15',
        ac: 19,
        armor: 'natural armor',
        hitDice: '18d12',
        speed: { walk: 40, burrow: 40, climb: 40, fly: 80 },
        scores: { str: 23, dex: 16, con: 21, int: 18, wis: 17, cha: 18 },
        saves: { dex: 'proficient', con: 'proficient', wis: 'proficient', cha: 'proficient' },
        skills: {
          history: 'proficient',
          perception: 'expert',
          persuasion: 'expert',
          stealth: 'proficient',
        },
        senses: { darkvision: 120, blindsight: 60 },
        damageImmunities: [rules.thunder],
        conditionImmunities: [rules.frightened],
        abilities: [
          {
            key: 'legendary-resistance',
            name: 'Legendary Resistance',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: ['If the dragon fails a saving throw, it can choose to succeed instead.'],
            uses: 2,
            recharge: 'Long rest',
          },
          {
            key: 'spider-climb',
            name: 'Spider Climb',
            timing: 'trait',
            icon: 'lucide/MoveUp',
            text: [
              'The dragon can climb difficult surfaces, including upside down on ceilings, without needing to make an ability check.',
            ],
          },
          {
            key: 'tunneler',
            name: 'Tunneler',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'The dragon can burrow through solid rock at half its burrow speed and can choose to leave a 10-foot-diameter tunnel in its wake.',
            ],
          },
          {
            key: 'innate-spellcasting-psionics',
            name: 'Innate Spellcasting (Psionics)',
            timing: 'trait',
            icon: 'gi/GiWizardStaff',
            text: [
              "The dragon's innate spellcasting ability is Intelligence (spell save ",
              { dc: 'int' },
              '). It can innately cast the following spells, requiring no components: 1/day each: ',
              refs.spells.scrying_srd_5_1,
              ', ',
              refs.spells.telekinesis_srd_5_1,
              ', ',
              refs.spells.teleportation_circle_srd_5_1,
            ],
          },
          {
            key: 'multiattack',
            name: 'Multiattack',
            timing: 'action',
            icon: 'gi/GiPaw',
            text: [
              'The dragon can use its ',
              { ability: 'frightful-presence' },
              '. It then makes two melee attacks, one with its bite and one with its claws.',
            ],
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
              reach: 10,
              damage: [
                { dice: '2d10', type: rules.piercing, addModifier: true },
                { dice: '1d6', type: rules.thunder },
              ],
            },
          },
          {
            key: 'claws',
            name: 'Claws',
            timing: 'action',
            icon: 'gi/GiClaws',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 10,
              damage: [{ dice: '3d8', type: rules.slashing, addModifier: true }],
            },
          },
          {
            key: 'tail',
            name: 'Tail',
            timing: 'action',
            icon: 'gi/GiWhiplash',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 10,
              damage: [{ dice: '2d8', type: rules.bludgeoning, addModifier: true }],
            },
          },
          {
            key: 'frightful-presence',
            name: 'Frightful Presence',
            timing: 'action',
            icon: 'gi/GiDeathSkull',
            text: [
              "Each creature of the dragon's choice that is within 120 feet of the dragon and aware of it must succeed on a ",
              { dc: 'int', save: 'wis' },
              ' Wisdom saving throw or become ',
              rules.frightened,
              " for 1 minute. A creature can repeat the saving throw at the end of each of its turns, ending the effect on itself on a success. If a creature's saving throw is successful or the effect ends for it, the creature is immune to the dragon's Frightful Presence for the next 24 hours.",
            ],
          },
          {
            key: 'debilitating-breath',
            name: 'Debilitating Breath',
            timing: 'action',
            icon: 'gi/GiDragonBreath',
            intent: 'damage',
            save: {
              ability: 'con',
              dc: 'con',
              target: { area: { shape: rules.cone, size: 60 } },
              onFail: {
                damage: [{ dice: '13d6', type: rules.thunder }],
                also: ['Is ', rules.incapacitated, ' until the end of its next turn.'],
              },
            },
            text: [
              "The dragon exhales a pulse of high-pitched, nearly inaudible sound in a 60-foot-cone. On a successful save, the creature takes half as much damage and isn't ",
              rules.incapacitated,
              '.',
            ],
            uses: 1,
            recharge: 'Recharge 5–6',
          },
        ],
        legendary: {
          uses: 3,
          actions: [
            {
              key: 'tail-attack',
              name: 'Tail Attack',
              icon: 'gi/GiWhiplash',
              text: ['The dragon makes a tail attack.'],
            },
            {
              key: 'telekinetic-fling',
              name: 'Telekinetic Fling',
              icon: 'gi/GiMagicSwirl',
              text: [
                "The dragon chooses a Small or smaller object that isn't being worn or carried that it can see within 60 feet of it, and magically hurls the object at a creature it can see within 60 feet of the object. The target must succeed on a ",
                { dc: 'int', save: 'dex' },
                ' Dexterity saving throw or take ',
                { roll: '4d6', printed: 15 },
                ' bludgeoning damage.',
              ],
            },
            {
              key: 'teleport',
              name: 'Teleport',
              icon: 'gi/GiTeleport',
              cost: 2,
              text: [
                'The dragon magically teleports to an unoccupied space it can see within 30 feet of it.',
              ],
            },
          ],
        },
      },
    },
  },
})
