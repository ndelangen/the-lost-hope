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
          'In the 2024 rules your background gives you a feat at level 1, and your sheet has neither. We think Guard fits best: it comes with Athletics, Perception and a board or card game, and Devan already has all three. In our story he served in a squad under ',
          refs.npcs.sergeant_collins,
          ' before he joined the party. Your ability scores and skills stay as they are.',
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
              'Once a turn, when you hit, you roll the weapon’s damage dice twice and keep the roll you like. Fits his time in the squad.',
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
      key: 'weapon-mastery',
      kind: 'idea',
      title: 'Use weapon mastery with Steve',
      text: [
        [
          'Weapon mastery gives two types of weapon an extra effect. You chose warhammer and longsword, but you fight with Steve, who counts as a mace. Choose mace for one of the two, and everyone Steve hits has ',
          refs.rules.disadvantage,
          ' on their next attack. You may change this after any ',
          refs.rules.long_rest,
          '.',
        ],
      ],
      options: [
        {
          label: 'Steve instead of the longsword',
          about: [
            [
              'You lose nothing: the longsword has the same effect. You keep the warhammer, which pushes people 10 feet away.',
            ],
          ],
          recommended: true,
        },
        {
          label: 'Steve instead of the warhammer',
          about: [['You can no longer push people away with the warhammer.']],
        },
        { label: 'Keep it as it is' },
      ],
    },
  ],
})
