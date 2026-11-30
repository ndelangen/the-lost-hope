import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createPublicationMonsters } from '#/definitions/library.ts'

const { rules } = campaignRefs

export default createPublicationMonsters({
  publication: refs.publications.ddex3_08_the_malady_of_elventree,
  monsters: {
    glabrezu: {
      name: 'Glabrezu',
      tags: ['demon'],
      alignment: 'chaotic evil',
      languages: ['Abyssal', 'telepathy 120 ft'],
      stats: {
        size: 'large',
        type: 'fiend',
        cr: '9',
        ac: 17,
        armor: 'natural armor',
        hitDice: '15d10',
        speed: { walk: 40 },
        scores: { str: 20, dex: 15, con: 21, int: 19, wis: 17, cha: 16 },
        saves: { str: 'proficient', con: 'proficient', wis: 'proficient', cha: 'proficient' },
        senses: { truesight: 120 },
        damageResistances: [rules.cold, rules.fire, rules.lightning],
        damageImmunities: [rules.poison],
        conditionImmunities: [rules.poisoned],
        nonmagicalResistances: [rules.bludgeoning, rules.piercing, rules.slashing],
        abilities: [
          {
            key: 'innate-spellcasting',
            name: 'Innate Spellcasting',
            timing: 'trait',
            icon: 'gi/GiWizardStaff',
            text: [
              'The glabrezu’s spellcasting ability is Intelligence (spell save ',
              { dc: 'int' },
              '). The glabrezu can innately cast the following spells, requiring no material components: At will: ',
              refs.spells.darkness_srd_5_1,
              ', ',
              refs.spells.detect_magic_srd_5_1,
              ', ',
              refs.spells.dispel_magic_srd_5_1,
              '; 1/day each: ',
              refs.spells.confusion_srd_5_1,
              ', ',
              refs.spells.fly_srd_5_1,
              ', ',
              refs.spells.power_word_stun_srd_5_1,
            ],
          },
          {
            key: 'magic-resistance',
            name: 'Magic Resistance',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'The glabrezu has advantage on saving throws against spells and other magical effects.',
            ],
          },
          {
            key: 'multiattack',
            name: 'Multiattack',
            timing: 'action',
            icon: 'gi/GiPaw',
            text: [
              'The glabrezu makes four attacks: two with its pincers and two with its fists. Alternatively, it makes two attacks with its pincers and casts one spell.',
            ],
          },
          {
            key: 'pincer',
            name: 'Pincer',
            timing: 'action',
            icon: 'lucide/Target',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 10,
              damage: [{ dice: '2d10', type: rules.bludgeoning, addModifier: true }],
            },
            text: [
              'If the target is a Medium or smaller creature, it is ',
              rules.grappled,
              ' (escape DC 15). The glabrezu has two pincers, each of which can grapple only one target.',
            ],
          },
          {
            key: 'fist',
            name: 'Fist',
            timing: 'action',
            icon: 'gi/GiFist',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              damage: [
                { dice: '2d4', type: rules.bludgeoning, addModifier: true, printedBonus: 2 },
              ],
            },
            text: [
              'The Malady of Elventree DM Appendix: NPC This section is provided to the Dungeon Master to help keep track of the various NPCs present in the adventure.',
            ],
          },
          {
            key: 'paelior-copperleaf-pay-lee-ore',
            name: 'Paelior Copperleaf (PAY-lee-ore)',
            timing: 'action',
            icon: 'gi/GiMagicSwirl',
            text: [
              'Male elf. The bronzeskinned, copper haired bartender in the southeast bar in the concert venue of the Hall of the Unicorn who loves compliments.',
            ],
          },
          {
            key: 'valantha-moonbreeze-vah-lahn-thuh',
            name: 'Valantha Moonbreeze (vah-LAHN-thuh)',
            timing: 'action',
            icon: 'gi/GiMagicSwirl',
            text: [
              'Female elf. The pale, silver-white haired bartender in the southwest bar in the concert venue of the Hall of the Unicorn. She loves a good joke or quip more than most things.',
            ],
          },
          {
            key: 'elanil-elassidil-el-uh-kneel-uh-lass-ih-deel',
            name: 'Elanil Elassidil (EL-uh-kneel uh-LASS-ih-deel)',
            timing: 'action',
            icon: 'gi/GiMagicSwirl',
            text: [
              'Female elf. Bard extraordinaire and member of the Harpers. Sends the characters into the Underdark to learn more about the strange duergar woman.',
            ],
          },
          {
            key: 'elisande-ell-ih-sand',
            name: 'Elisande (ELL-ih-sand)',
            timing: 'action',
            icon: 'gi/GiMagicSwirl',
            text: [
              'Human female. A young and thoroughly disquieting girl. Introduced in DDEX1-3 Shadows over the Moonsea and appeared in DDEX-10 Tyranny in Phlan. Elisande is seldom seen without her goat.',
            ],
          },
          {
            key: 'goat-gote',
            name: 'Goat (GOTE)',
            timing: 'action',
            icon: 'gi/GiMagicSwirl',
            text: [
              'Male goat. Goat eat food. Food goat food. Food.Shagah (SHUH-guh). Female kuo-toa. Archpriest and leader of the kuo-toa outpost in the Waydown River.',
            ],
          },
          {
            key: 'galuum-guh-loom',
            name: 'Galuum (guh-LOOM)',
            timing: 'action',
            icon: 'gi/GiMagicSwirl',
            text: [
              'Male mind flayer. Sent by the elder brain of Ryxyg, a mind flayer enclave, to capture duergar to use as slaves.',
            ],
          },
          {
            key: 'ashroot',
            name: 'Ashroot',
            timing: 'action',
            icon: 'gi/GiMagicSwirl',
            text: [
              "Succubus disguised as a female svirfneblin. An agent of Lord Graz'zt, she was sent to Zortagra to ensure that the marilith-shaped samovar is used. During the course of the adventure she attempts to lead the group to the Sundered Skull Pyramid, where her allies, the shadow demons, stand ready to oppose any who threaten Graz'zt's plan.",
            ],
          },
          {
            key: 'daleen-duerna-duh-leen-dwair-nuh',
            name: 'Daleen Duerna (duh-LEEN DWAIR-nuh)',
            timing: 'action',
            icon: 'gi/GiMagicSwirl',
            text: [
              'Female duergar. She is Laird of Zortagra. Three weeks ago she stole the marilith-shaped samovar during a failed attempt to rescue her consort from captivity at the hands of the fire giants of Maerimydra. She has been driven mad after drinking from the samovar.',
            ],
          },
        ],
      },
    },
    kuo_toa: {
      name: 'Kuo-toa',
      tags: ['kuo-toa'],
      alignment: 'neutral evil',
      languages: ['Undercommon'],
      stats: {
        size: 'medium',
        type: 'humanoid',
        cr: '1/4',
        ac: 13,
        armor: 'natural armor, shield',
        hitDice: '4d8',
        speed: { walk: 30, swim: 30 },
        scores: { str: 13, dex: 10, con: 11, int: 11, wis: 10, cha: 8 },
        skills: { perception: 'expert' },
        senses: { darkvision: 120 },
        abilities: [
          {
            key: 'amphibious',
            name: 'Amphibious',
            timing: 'trait',
            icon: 'gi/GiWaterSplash',
            text: ['The kuo-toa can breathe air and water.'],
          },
          {
            key: 'otherworldly-perception',
            name: 'Otherworldly Perception',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'The kuo-toa can sense the presence of any creature within 30 feet of it that is ',
              rules.invisible,
              ' or on the Ethereal Plane. It can pinpoint such a creature that is moving.',
            ],
          },
          {
            key: 'slippery',
            name: 'Slippery',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'The kuo-toa has advantage on ability checks and saving throws made to escape a grapple.',
            ],
          },
          {
            key: 'sunlight-sensitivity',
            name: 'Sunlight Sensitivity',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'While in sunlight, the kuo-toa has disadvantage on attack rolls, as well as on Wisdom (Perception) checks that rely on sight.',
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
              reach: 5,
              damage: [{ dice: '1d4', type: rules.piercing, addModifier: true }],
            },
          },
          {
            key: 'spear',
            name: 'Spear',
            timing: 'action',
            icon: 'gi/GiThrownDaggers',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              thrown: [20, 60],
              twoHanded: [{ dice: '1d8', type: rules.piercing, addModifier: true }],
              damage: [{ dice: '1d6', type: rules.piercing, addModifier: true }],
            },
          },
          {
            key: 'net',
            name: 'Net',
            timing: 'action',
            icon: 'gi/GiMagicSwirl',
            text: [
              'Ranged Weapon Attack: ',
              { toHit: 'str' },
              ' to hit',
              ', range 5/15 ft., one Large or smaller creature. Hit: The target is ',
              rules.restrained,
              '. A creature can use its action to make a DC 10 Strength check to free itself or another creature in a net, ending the effect on a success. Dealing 5 slashing damage to the net (AC 10) frees the target without harming it and destroys the net.',
            ],
          },
          {
            key: 'sticky-shield',
            name: 'Sticky Shield',
            timing: 'reaction',
            icon: 'gi/GiMagicSwirl',
            text: [
              'When a creature misses the kuo-toa with a melee weapon attack, the kuo-toa uses its sticky shield to catch the weapon. The attacker must succeed on a ',
              { dc: 'str' },
              ' Strength saving throw, or the weapon becomes stuck to the kuo-toa’s shield. If the weapon’s wielder can’t or won’t let go of the weapon, the wielder is ',
              rules.grappled,
              ' while the weapon is stuck. While stuck, the weapon can’t be used. A creature can pull the weapon free by taking an action to make a DC 11 Strength check and succeeding.',
            ],
          },
        ],
      },
    },
    umber_hulk: {
      name: 'Umber Hulk',
      alignment: 'chaotic evil',
      languages: ['Umber Hulk'],
      stats: {
        size: 'large',
        type: 'monstrosity',
        cr: '5',
        ac: 18,
        armor: 'natural armor',
        hitDice: '11d10',
        speed: { walk: 30, burrow: 20 },
        scores: { str: 20, dex: 13, con: 16, int: 9, wis: 10, cha: 10 },
        senses: { darkvision: 120, tremorsense: 60 },
        abilities: [
          {
            key: 'confusing-gaze',
            name: 'Confusing Gaze',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'When a creature starts its turn within 30 feet of the umber hulk and is able to see the umber hulk’s eyes, the umber hulk can magically force it to make a ',
              { dc: 'cha', printed: 15 },
              ' Charisma saving throw, unless the umber hulk is ',
              rules.incapacitated,
              '. On a failed saving throw, ',
              { effect: 'gaze-confusion' },
              '. Unless surprised, a creature can avert its eyes to avoid the saving throw at the start of its turn. If the creature does so, it can’t see the umber hulk until the start of its next turn, when it can avert its eyes again. If the creature looks at the umber hulk in the meantime, it must immediately make the save.',
            ],
            effects: [
              {
                key: 'gaze-confusion',
                name: 'Gaze confusion',
                lands: { on: 'save', save: 'cha', dc: 'cha', printed: 15 },
                text: [
                  'The creature can’t take reactions until the start of its next turn and rolls a d8 to determine what it does during that turn. On a 1 to 4, the creature does nothing. On a 5 or 6, the creature takes no action but uses all its movement to move in a random direction. On a 7 or 8, the creature makes one melee attack against a random creature, or it does nothing if no creature is within reach.',
                ],
                lasts: { kind: 'turn', boundary: 'start', whose: 'target' },
              },
            ],
          },
          {
            key: 'tunneler',
            name: 'Tunneler',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'The umber hulk can burrow through solid rock at half its burrowing speed and leaves a 5 foot-wide, 8-foot-high tunnel in its wake.',
            ],
          },
          {
            key: 'multiattack',
            name: 'Multiattack',
            timing: 'action',
            icon: 'gi/GiPaw',
            text: [
              'The umber hulk makes three attacks: two with its claws and one with its mandibles.',
            ],
          },
          {
            key: 'claw',
            name: 'Claw',
            timing: 'action',
            icon: 'gi/GiClaws',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              damage: [{ dice: '1d8', type: rules.slashing, addModifier: true }],
            },
          },
        ],
      },
    },
  },
})
