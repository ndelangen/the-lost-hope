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
          'Paladins learn a fighting style at level 2. We can’t find one on Devan’s sheet, so you are probably missing a bonus you already earned.',
        ],
      ],
      options: [
        {
          label: 'Dueling',
          about: [
            ['+2 damage on every hit with Steve, as long as your other hand holds only a shield.'],
          ],
          recommended: true,
        },
        { label: 'Defense', about: [['+1 AC while you wear armour.']] },
        {
          label: 'Protection',
          about: [
            [
              'With your shield up, you use your reaction to give attacks on a friend next to you ',
              refs.rules.disadvantage,
              '.',
            ],
          ],
        },
        {
          label: 'Blessed Warrior',
          about: [['Two cleric cantrips, such as Guidance and Sacred Flame.']],
        },
      ],
    },
    {
      key: 'oath',
      kind: 'choice',
      title: 'Which oath did Devan swear?',
      text: [
        [
          'Paladins swear an oath at level 3. It gives Devan extra spells that are always prepared and new ways to use Channel Divinity. It also says what he stands for, so pick what fits him, not what hits hardest.',
        ],
      ],
      options: [
        {
          label: 'Oath of Glory',
          about: [
            ['He and his friends are meant for great deeds, and he trains hard to earn them.'],
          ],
        },
        {
          label: 'Oath of Devotion',
          about: [['Justice and order. He holds himself to a high standard.']],
        },
        {
          label: 'Oath of Vengeance',
          about: [['He punishes those who have done terrible things.']],
        },
        {
          label: 'Oath of the Ancients',
          about: [['He protects life, light and everything worth loving in the world.']],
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
          'At level 4 you raise your ability scores or take a feat. We can’t see that you did. Devan has Strength 18 and Charisma 15 now.',
        ],
      ],
      options: [
        {
          label: 'Strength 20',
          about: [['+1 to hit and +1 damage with everything you swing or throw.']],
          recommended: true,
        },
        {
          label: 'Charisma 16, and +1 somewhere else',
          about: [
            [
              'Your spells get harder to resist. At level 6 your Charisma also starts to help you and the friends next to you on ',
              refs.rules.saving_throw,
              's.',
            ],
          ],
        },
        {
          label: 'I want a feat',
          about: [['Write which one in the box below, or ask for ideas.']],
        },
        { label: 'I already did', about: [['Write what you took in the box below.']] },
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
        { label: 'Mace instead of longsword', recommended: true },
        { label: 'Mace instead of warhammer' },
        { label: 'Keep it as it is' },
      ],
    },
    {
      key: 'starting-feat',
      kind: 'check',
      title: 'What is Devan’s background?',
      text: [
        [
          'In the 2024 rules your background gives you a feat at level 1. We can’t find a background or that feat on your sheet. Tell us what Devan did before he became an adventurer, and we’ll suggest a feat that fits.',
        ],
      ],
      options: [
        {
          label: 'I’ll describe it',
          about: [['One or two sentences in the box below is enough.']],
        },
        { label: 'I don’t know, suggest something' },
      ],
    },
    {
      key: 'hit-points',
      kind: 'check',
      title: 'Hit points: 44 by the table rule',
      text: [
        [
          'At this table nobody rolls for hit points: everyone takes the fixed average for each level. For Devan that makes 44 now and 52 at level 6. Your sheet says 60, which is what you get when every level counts as a maximum roll.',
        ],
      ],
      options: [
        { label: 'OK, make it 44' },
        { label: 'My 60 has a reason', about: [['Write it in the box below.']] },
      ],
    },
    {
      key: 'armor-class',
      kind: 'check',
      title: 'Armor Class: 20 until you pick up your new plate',
      text: [
        [
          'Your sheet says 21. That already counts the +1 plate armour you ordered from ',
          refs.npcs.bessy,
          ', but you haven’t collected it yet. With normal plate and your shield you have 20.',
        ],
      ],
      options: [
        { label: 'OK, 20 for now' },
        { label: 'I think it’s 21', about: [['Write why in the box below.']] },
      ],
    },
  ],
})
