import { refs } from '#/data/generated/refs.ts'
import { create } from '#/definitions/suggestion.ts'

export default create({
  pc: refs.pcs.auren,
  suggestions: [
    {
      key: 'spellbook',
      kind: 'choice',
      title: 'Your spellbook has room for three more spells',
      text: [
        [
          'A level 2 wizard has 8 level 1 spells in their book. Yours has five: Grease, Tasha’s Hideous Laughter, Shield, Protection from Evil and Good, and Feather Fall. Choose three more.',
        ],
        [
          'Tip: spells marked “ritual” are the best deal. You can cast them straight from the book, without preparing them and without a spell slot. It only takes 10 minutes longer.',
        ],
      ],
      options: [
        {
          label: 'Detect Magic, Identify and Unseen Servant',
          about: [
            [
              'All three are rituals. See magic within 30 feet, learn what a magic item does, and have an invisible helper for an hour. Identify needs a pearl worth 100 gold, which you keep.',
            ],
          ],
          recommended: true,
        },
        {
          label: 'I’ll name my own three',
          about: [['Write them in the box below. Any level 1 wizard spell is fine.']],
        },
      ],
    },
    {
      key: 'tough',
      kind: 'choice',
      title: 'Tough or +2 Intelligence?',
      text: [
        [
          'Your classes have given you one feat so far, at artificer level 4. You can spend it on Tough or on +2 Intelligence, and your sheet has both.',
        ],
      ],
      reply: [
        [
          'Thanks! We looked it up: on your D&D Beyond sheet that level 4 pick is the +2 Intelligence, and Tough was added next to it by hand. Which of the two do you want to keep?',
        ],
      ],
      options: [
        {
          label: 'Keep +2 Intelligence and drop Tough',
          about: [
            ['49 hit points and Intelligence 18. Your spells and gauntlets stay as they are now.'],
          ],
          recommended: true,
        },
        {
          label: 'Keep Tough and drop +2 Intelligence',
          about: [
            [
              '61 hit points and Intelligence 16. Your spells and gauntlets hit a little less often (1 lower on the die), and your gauntlets do 1 less damage.',
            ],
          ],
        },
      ],
    },
  ],
})
