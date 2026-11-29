import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createPublicationMonsters } from '#/definitions/library.ts'

const { rules } = campaignRefs

export default createPublicationMonsters({
  publication: refs.publications.adventures_in_the_forgotten_realms_deepest_night,
  monsters: {
    giant_zombie_constrictor_snake: {
      name: 'Giant Zombie Constrictor Snake',
      alignment: 'neutral evil',
      languages: [],
      appearance: [['An enormous, rotting snake slithers on, a husk of what it was.']],
      lore: [
        [
          'The yuan-ti gave Medium-sized constrictors to Kyrilla as offerings to win her knowledge and power. Fed on supplicants and prisoners, they grew huge. After the yuan-ti turned on Kyrilla and killed the snakes, cursed magic in her lair got them moving again. Leaving the lair kills them.',
        ],
        ['Sources: ', 'Adventures in the Forgotten Realms: Deepest Night'],
      ],
      stats: {
        size: 'huge',
        type: 'undead',
        cr: '8',
        ac: 15,
        armor: 'natural armor',
        hitDice: '22d12',
        speed: { walk: 30, climb: 20, swim: 30 },
        scores: { str: 19, dex: 16, con: 14, int: 1, wis: 15, cha: 4 },
        skills: { perception: 'proficient', stealth: 'proficient' },
        senses: { darkvision: 60, blindsight: 15 },
        damageVulnerabilities: [rules.poison],
        abilities: [
          {
            key: 'sunlight-vulnerability',
            name: 'Sunlight Vulnerability',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'While in sunlight, the snake has disadvantage on attack rolls and on Wisdom (Perception) checks that rely on sight. When the snake begins its turn in sunlight, it immediately suffers 10 radiant damage.',
            ],
          },
          {
            key: 'undead-fortitude',
            name: 'Undead Fortitude',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'If damage reduces the snake to 0 hit points, it must make a Constitution saving throw with a DC of 5 + the damage taken, unless the damage is radiant or from a critical hit. On a success, the snake drops to 1 hit point instead.',
            ],
          },
          {
            key: 'multiattack',
            name: 'Multiattack',
            timing: 'action',
            icon: 'gi/GiPaw',
            text: [
              'The snake makes two attacks: one with its bite and one with a constrict attack.',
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
              damage: [{ dice: '3d8', type: rules.piercing, addModifier: true }],
            },
            save: {
              ability: 'con',
              dc: 'str',
              target: { creatures: 1, range: 10, which: 'it hits' },
              onFail: {
                damage: [{ dice: '5d6', type: rules.poison }],
              },
              onSuccess: 'half',
            },
            effects: [],
          },
          {
            key: 'constrict',
            name: 'Constrict',
            timing: 'action',
            icon: 'gi/GiTentacleStrike',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              damage: [{ dice: '3d8', type: rules.bludgeoning, addModifier: true }],
            },
            text: [
              'The target is ',
              { effect: 'grabbed' },
              ' and the snake cannot constrict another target.',
            ],
            effects: [
              {
                key: 'grabbed',
                name: 'Grabbed',
                lands: { on: 'hit' },
                conditions: [rules.grappled, rules.restrained],
                lasts: { kind: 'until-removed' },
                ends: { escape: { dc: 'str', printed: 16 } },
              },
            ],
          },
        ],
      },
    },
    hamish_hewland: {
      name: 'Hamish Hewland',
      alignment: 'neutral good',
      languages: ['Common', 'Dwarvish', 'Giant'],
      appearance: [
        [
          'Hamish is a gentle giant with brown skin, good posture and long hair in three neat braids. He carries a big axe, and his pockets bulge with snacks.',
        ],
      ],
      lore: [
        [
          "He has a fierce laugh and comes from Waterdeep, and he went into the Sword Coast wilds with his friends Sylvene and Artura, in a party that also had Waltarn Everlake, a human from Secomber. He overpacks, carrying both a dungeoneer's and an explorer's pack, and once had a wooden shield Artura made him, now rotted away. He would risk his life for his friends, and he trusts others so readily that he can be naive.",
        ],
        ['Sources: ', 'Adventures in the Forgotten Realms: Deepest Night'],
      ],
      stats: {
        size: 'huge',
        type: 'giant',
        cr: '5',
        ac: 13,
        hitDice: '10d12',
        speed: { walk: 40 },
        scores: { str: 23, dex: 11, con: 15, int: 10, wis: 14, cha: 10 },
        saves: { str: 'proficient', wis: 'proficient' },
        skills: {
          athletics: 'proficient',
          history: 'proficient',
          insight: 'proficient',
          perception: 'proficient',
        },
        abilities: [
          {
            key: 'multiattack',
            name: 'Multiattack',
            timing: 'action',
            icon: 'gi/GiPaw',
            text: ['Hamish makes two attacks with his axe or throws two rocks.'],
          },
          {
            key: 'axe',
            name: 'Axe',
            timing: 'action',
            icon: 'gi/GiBattleAxe',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 5,
              damage: [{ dice: '2d10', type: rules.slashing, addModifier: true }],
            },
          },
          {
            key: 'rock',
            name: 'Rock',
            timing: 'action',
            icon: 'gi/GiSlingshot',
            intent: 'damage',
            attack: {
              kind: 'ranged',
              ability: 'str',
              range: [60, 240],
              damage: [{ dice: '2d10', type: rules.bludgeoning, addModifier: true }],
            },
          },
          {
            key: 'parry',
            name: 'Parry',
            timing: 'reaction',
            icon: 'gi/GiMagicSwirl',
            text: [
              'Hamish adds 2 to his AC against one melee attack that would hit him. To do so, he must see the attacker and be wielding a melee weapon or a shield.',
            ],
          },
        ],
      },
    },
    kyrilla_accursed_gorgon: {
      name: 'Kyrilla, Accursed Gorgon',
      alignment: 'lawful evil',
      languages: ['Common', 'Draconic', 'Primordial'],
      appearance: [
        [
          'A gorgon with sickly pale skin, matte grey and green cable-like hair, glowing green eyes that light the space in front of her, four needle fangs, slicing claws and a long segmented tail instead of legs. She wears a bluish jade ring that reflects no light.',
        ],
      ],
      lore: [
        [
          "Part of Kyrilla still hopes for forgiveness for her endless curse, but bitterness and malice have taken over, and she can only imagine escaping eternity by earning the gods' respect through sheer persistence. She wants fear and loathing, not pity, and since the death of her love Kathikon she has forgotten mercy. She judges others quickly, never admits fault and cares about nobody else. The powers her curse and a yuan-ti cult gave her mean little to her; she prefers to wallow in misery and hatred. She needs no food or drink but still breathes and sleeps. Her ring lets her cross water and was given long ago by an emissary of the Serpent Kingdoms. She reverts to her former looks on dying.",
        ],
        ['Sources: ', 'Adventures in the Forgotten Realms: Deepest Night'],
      ],
      stats: {
        size: 'large',
        type: 'monstrosity',
        cr: '10',
        ac: 15,
        armor: 'natural armor',
        hitDice: '15d10',
        speed: { walk: 30 },
        scores: { str: 11, dex: 16, con: 16, int: 14, wis: 14, cha: 15 },
        saves: { wis: 'proficient', cha: 'proficient' },
        skills: {
          deception: 'proficient',
          insight: 'proficient',
          perception: 'proficient',
          stealth: 'proficient',
        },
        senses: { darkvision: 60 },
        damageImmunities: [rules.poison],
        conditionImmunities: [rules.charmed],
        nonmagicalResistances: [rules.bludgeoning, rules.piercing, rules.slashing],
        abilities: [
          {
            key: 'feed-on-pain',
            name: 'Feed On Pain',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'The first time she hits with a weapon attack on her turn, Kyrilla can deal an extra ',
              { roll: '3d10' },
              ' poison damage to the target and regains a number of hit points equal to half the damage dealt.',
            ],
            uses: 2,
            recharge: 'Long rest',
          },
          {
            key: 'legendary-resistance',
            name: 'Legendary Resistance',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: ['If she fails a saving throw, Kyrilla can choose to succeed instead.'],
            uses: 2,
            recharge: 'Long rest',
          },
          {
            key: 'petrifying-gaze',
            name: 'Petrifying Gaze',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              "When a creature that can see Kyrilla's eyes starts its turn within 30 feet of her, Kyrilla can force it to make a ",
              { dc: 'wis', save: 'con' },
              " Constitution saving throw if Kyrilla isn't ",
              rules.incapacitated,
              ' and can see the creature. If the saving throw fails by 5 or more, the creature is instantly ',
              rules.petrified,
              '. Otherwise, a creature that fails the save begins to turn to stone and is ',
              { effect: 'gaze-restrained' },
              ". Unless surprised, a creature can avert its eyes to avoid the saving throw at the start of its turn. If the creature does so, it can't see Kyrilla until the start of its next turn, when it can avert its eyes again. If the creature looks at Kyrilla in the meantime, it must immediately make the save. Kyrilla's accursed gaze does not affect undead or constructs. If Kyrilla sees herself reflected on a polished surface within 30 feet of her and in an area of bright light, she is, due to her curse, affected by her own gaze.",
            ],
            effects: [
              {
                key: 'gaze-restrained',
                name: 'Turning to stone',
                lands: { on: 'save', save: 'con', dc: 'wis' },
                conditions: [rules.restrained],
                lasts: { kind: 'until-removed' },
                ends: { repeatSave: ['end-of-turn'] },
                becomes: {
                  failures: 1,
                  key: 'gaze-petrified',
                  name: 'Petrified',
                  conditions: [rules.petrified],
                  lasts: { kind: 'until-removed' },
                  text: [
                    'The petrification lasts until the creature is freed by the greater restoration spell or other magic.',
                  ],
                },
                text: [
                  'The ',
                  rules.restrained,
                  ' creature must repeat the saving throw at the end of its next turn, becoming ',
                  rules.petrified,
                  ' on a failure or ending the effect on a success.',
                ],
              },
            ],
          },
          {
            key: 'sunlight-sensitivity',
            name: 'Sunlight Sensitivity',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'While in sunlight, Kyrilla has disadvantage on attack rolls and on Wisdom (Perception) checks that rely on sight.',
            ],
          },
          {
            key: 'multiattack',
            name: 'Multiattack',
            timing: 'action',
            icon: 'gi/GiPaw',
            text: [
              'Kyrilla makes one attack to constrict and two attacks with her claws, or she makes three attacks with her longbow.',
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
              ability: 'dex',
              reach: 5,
              damage: [{ dice: '3d6', type: rules.slashing, addModifier: true }],
            },
          },
          {
            key: 'constrict',
            name: 'Constrict',
            timing: 'action',
            icon: 'gi/GiTentacleStrike',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'str',
              reach: 10,
              damage: [{ dice: '3d6', type: rules.bludgeoning, addModifier: true }],
            },
            text: [
              'The target is ',
              { effect: 'constricted' },
              ' if it is a Large or smaller creature. Until this grapple ends, the target is ',
              rules.restrained,
              ", and Kyrilla can't constrict another target.",
            ],
            effects: [
              {
                key: 'constricted',
                name: 'Constricted',
                lands: { on: 'hit' },
                conditions: [rules.grappled, rules.restrained],
                lasts: { kind: 'until-removed' },
                ends: { escape: { dc: 'str', printed: 13 } },
              },
            ],
          },
          {
            key: 'longbow',
            name: 'Longbow',
            timing: 'action',
            icon: 'gi/GiCrossbow',
            intent: 'damage',
            attack: {
              kind: 'ranged',
              ability: 'dex',
              range: [150, 600],
              damage: [{ dice: '3d8', type: rules.piercing, addModifier: true }],
            },
          },
          {
            key: 'summon-swarm-of-poisonous-snakes',
            name: 'Summon Swarm of Poisonous Snakes',
            timing: 'action',
            icon: 'gi/GiPoisonBottle',
            text: [
              "Kyrilla conjures a swarm of poisonous snakes into an empty space within 10 feet of her. The swarm is under Kyrilla's control and acts on her turn, immediately after her in the initiative order. It remains in existence for up to 1 hour. She can summon no more than three swarms per day. Kyrilla can banish any or all of her summoned swarms with a bonus action.",
            ],
            uses: 1,
            recharge: 'Recharge 5–6',
          },
        ],
        legendary: {
          uses: 3,
          actions: [
            {
              key: 'claw-2',
              name: 'Claw',
              icon: 'gi/GiClaws',
              text: ['Kyrilla or a swarm of poisonous snakes makes a weapon attack.'],
            },
            {
              key: 'detect',
              name: 'Detect',
              icon: 'gi/GiMagicSwirl',
              text: ['Kyrilla makes a Wisdom (Perception) check.'],
            },
            {
              key: 'slither',
              name: 'Slither',
              icon: 'gi/GiMagicSwirl',
              text: ['Kyrilla moves up to her speed without provoking opportunity attacks.'],
            },
          ],
        },
      },
    },
    skeletal_horror: {
      name: 'Skeletal Horror',
      alignment: 'neutral evil',
      languages: [],
      appearance: [
        [
          'A mass of bones that scrambles on a dozen hands and feet with no fixed shape, now like a centipede and now like a rearing bear. It has many skulls, yet it always seems headless.',
        ],
      ],
      lore: [
        [
          "Kyrilla's lair holds skeletal horrors built from the remains of yuan-ti. Some were followers seeking her teachings, and others were thieves after her power. She spared none of them, and their bones now serve her.",
        ],
        ['Sources: ', 'Adventures in the Forgotten Realms: Deepest Night'],
      ],
      stats: {
        size: 'large',
        type: 'undead',
        cr: '6',
        ac: 13,
        hitDice: '20d10',
        printed: { passivePerception: 16 },
        speed: { walk: 30 },
        scores: { str: 16, dex: 14, con: 15, int: 6, wis: 10, cha: 5 },
        skills: { perception: 'proficient' },
        senses: { darkvision: 60 },
        damageImmunities: [rules.poison],
        damageVulnerabilities: [rules.bludgeoning],
        conditionImmunities: [rules.exhaustion, rules.poisoned],
        abilities: [
          {
            key: 'multiattack',
            name: 'Multiattack',
            timing: 'action',
            icon: 'gi/GiPaw',
            text: ['The horror makes two attacks with its claws.'],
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
              damage: [{ dice: '3d10', type: rules.slashing, addModifier: true }],
            },
          },
          {
            key: 'wave-of-bones',
            name: 'Wave of Bones',
            timing: 'action',
            icon: 'gi/GiMagicSwirl',
            intent: 'damage',
            save: {
              ability: 'dex',
              dc: 'dex',
              target: { area: { shape: rules.emanation, size: 10 } },
              onFail: {
                damage: [{ dice: '4d8', type: rules.bludgeoning }],
              },
              onSuccess: 'half',
              printedDc: 15,
            },
            text: [
              'The horror crashes into foes like a wave before quickly reforming. A creature that fails this saving throw is also knocked ',
              { effect: 'knocked-prone' },
              '.',
            ],
            effects: [
              {
                key: 'knocked-prone',
                name: 'Knocked prone',
                lands: { on: 'failed-save' },
                conditions: [rules.prone],
                lasts: { kind: 'until-removed' },
              },
            ],
            uses: 1,
            recharge: 'Recharge 5–6',
          },
        ],
      },
    },
  },
})
