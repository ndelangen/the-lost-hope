import { refs } from '#/data/generated/refs.ts'
import { create } from '#/definitions/suggestion.ts'

export default create({
  pc: refs.pcs.devan,
  suggestions: [
    {
      key: 'fighting-style',
      kind: 'choice',
      title: 'Pick a fighting style',
      text: [
        [
          'Paladins learn a fighting style at level 2. On your sheet that choice is still open, so you are missing a bonus you already earned.',
        ],
      ],
      options: [
        {
          label: 'Dueling',
          about: [
            [
              '+2 damage on every hit with Steve, as long as your other hand holds only a shield. That is how you already fight. A hit goes from about 10 damage to about 12, and you attack twice a turn.',
            ],
          ],
          recommended: true,
        },
        {
          label: 'Defense',
          about: [
            [
              '+1 ',
              refs.rules.armor_class,
              ' while you wear armour. It always works, whatever weapon you hold.',
            ],
          ],
        },
        {
          label: 'Protection',
          about: [
            [
              'When someone attacks a friend next to you, you raise your shield and give that attack ',
              refs.rules.disadvantage,
              '. It costs your reaction, so you can’t also make an opportunity attack that round.',
            ],
          ],
        },
        {
          label: 'Blessed Warrior',
          about: [
            [
              'Two cleric cantrips. Guidance adds 1d4 to a friend’s skill check, and Sacred Flame hits from a distance. More useful outside fights than in them.',
            ],
          ],
        },
      ],
    },
    {
      key: 'oath',
      kind: 'choice',
      title: 'Which oath did Devan swear?',
      text: [
        [
          'Paladins swear an oath at level 3. It gives Devan spells that are always prepared and a new way to use Channel Divinity, which you can do twice before you need a rest. Your sheet has no oath now, but an older copy listed Inspiring Smite and Peerless Athlete. Those belong to the Oath of Glory.',
        ],
        [
          'It also says what he stands for. He is a wandering priest of the ',
          refs.organizations.church_of_gruumsh,
          ', and he lost his squad at ',
          refs.locations.fairhaven,
          '. Pick what fits him, not what hits hardest.',
        ],
      ],
      options: [
        {
          label: 'Oath of Glory',
          about: [
            [
              'He proves himself through great deeds, and lifts his friends with him. That fits the church: “Strength is proven in struggle, never claimed.”',
            ],
            [
              'After a Divine Smite you can hand out 2d8 + 5 ',
              refs.rules.temporary_hit_points,
              ' among friends nearby. Spells: Guiding Bolt, Heroism, Enhance Ability, Magic Weapon.',
            ],
          ],
          recommended: true,
        },
        {
          label: 'Oath of Vengeance',
          about: [
            ['He hunts down those who did terrible things to the people he loved.'],
            [
              'You mark one enemy and attack it with ',
              refs.rules.advantage,
              ' for a minute. When it falls, you mark the next. Spells: Bane, Hunter’s Mark, Hold Person, Misty Step. The strongest one against a single big enemy.',
            ],
          ],
        },
        {
          label: 'Oath of Devotion',
          about: [
            ['He keeps his word, tells the truth and protects the weak.'],
            [
              'Steve glows and hits with +2 extra for 10 minutes. Spells: Protection from Evil and Good, Shield of Faith, Aid, Zone of Truth.',
            ],
          ],
        },
        {
          label: 'Oath of the Ancients',
          about: [
            ['He protects life, joy and everything worth loving in the world.'],
            [
              'Vines hold the enemies around you in place if they fail a Strength save. Spells: Ensnaring Strike, Speak with Animals, Misty Step, Moonbeam.',
            ],
          ],
        },
        {
          label: 'Not sure, help me choose',
          about: [['Write what Devan cares about in the box below, and we’ll suggest one.']],
        },
      ],
    },
    {
      key: 'level-4-feat',
      kind: 'choice',
      title: 'Choose your level 4 improvement',
      text: [
        [
          'At level 4 you raise your ability scores or take a feat that raises one of them. On your sheet that choice is still open. Devan has Strength 18 and Charisma 15 now.',
        ],
      ],
      options: [
        {
          label: 'Strength 20',
          about: [
            [
              '+1 to hit and +1 damage with everything you swing or throw, and Strength can’t go higher than 20. Steve goes from +8 to +9 to hit.',
            ],
          ],
          recommended: true,
        },
        {
          label: 'Inspiring Leader, with Charisma 16',
          about: [
            [
              'After every rest you give up to six friends ',
              refs.rules.temporary_hit_points,
              ': 8 each now, 9 at level 6. Your spells also get a little harder to resist.',
            ],
            [
              'At level 6 you and friends within 10 feet add your Charisma bonus to every ',
              refs.rules.saving_throw,
              '. With this it’s +3 instead of +2.',
            ],
          ],
        },
        {
          label: 'Another feat',
          about: [['Write which one in the box below, or tell us what you’d like to be good at.']],
        },
        { label: 'I already chose', about: [['Write what you took in the box below.']] },
      ],
    },
    {
      key: 'starting-feat',
      kind: 'choice',
      title: 'What did Devan do before he became an adventurer?',
      text: [
        [
          'In the 2024 rules your background gives you a feat at level 1, and your sheet has neither. We think Guard fits best: it comes with Athletics, Perception and a board or card game, and Devan already has all three. In our story he also defended ',
          refs.locations.fairhaven,
          ' with his squad. Your ability scores and skills stay as they are.',
        ],
      ],
      options: [
        {
          label: 'Guard, with the Alert feat',
          about: [
            [
              'You add +3 to ',
              refs.rules.initiative,
              ', so +5 in total. You may also trade places in the turn order with a friend who agrees.',
            ],
          ],
          recommended: true,
        },
        {
          label: 'Soldier, with Savage Attacker',
          about: [
            [
              'Once a turn, when you hit, you roll the weapon’s damage dice twice and keep the roll you like. Fits a life in the war-band.',
            ],
          ],
        },
        {
          label: 'Acolyte, with Magic Initiate',
          about: [
            [
              'Two cleric cantrips and one level 1 cleric spell, free once a day. Fits if he grew up in the church.',
            ],
          ],
        },
        {
          label: 'Something else',
          about: [['Describe it in the box below. One or two sentences is enough.']],
        },
      ],
    },
    {
      key: 'armor-class',
      kind: 'check',
      title: 'Which armour is Devan wearing now?',
      text: [
        [
          'Your sheet says ',
          refs.rules.armor_class,
          ' 21. That counts the +1 plate that ',
          refs.pcs.cassian_veyl,
          ' paid for, but as far as we know ',
          refs.npcs.bessy,
          ' still has it in her stall. Until you pick it up you wear something else.',
        ],
      ],
      options: [
        { label: 'Normal plate and a shield: 20' },
        {
          label: 'Chain mail and a shield: 18',
          about: [['The only other armour on your D&D Beyond sheet.']],
        },
        {
          label: 'I already have the +1 plate: 21',
          about: [['Write when you got it in the box below.']],
        },
      ],
    },
    {
      key: 'hit-points',
      kind: 'check',
      title: 'Hit points: 44 by the table rule',
      text: [
        [
          'At this table nobody rolls for hit points: everyone takes the fixed average for each level. For Devan that makes 10 at level 1 and 6 for each level after it, plus 2 per level for his Constitution. That is 44 now and 52 at level 6. The 60 on your sheet was typed in by hand.',
        ],
      ],
      options: [
        { label: 'OK, make it 44' },
        { label: 'My 60 has a reason', about: [['Write it in the box below.']] },
      ],
    },
    {
      key: 'weapon-mastery',
      kind: 'idea',
      title: 'Use weapon mastery with Steve',
      text: [
        [
          'You chose warhammer and longsword for weapon mastery, but you fight with Steve, and Steve is a mace. Swap one of them for mace, and everyone Steve hits has ',
          refs.rules.disadvantage,
          ' on their next attack. You may change this after any ',
          refs.rules.long_rest,
          '.',
        ],
      ],
      options: [
        {
          label: 'Mace instead of longsword',
          about: [
            [
              'You lose nothing: the longsword does the same as the mace. You keep the warhammer, which pushes people 10 feet away.',
            ],
          ],
          recommended: true,
        },
        {
          label: 'Mace instead of warhammer',
          about: [['You can no longer push people away with the warhammer.']],
        },
        { label: 'Keep it as it is' },
      ],
    },
  ],
})
