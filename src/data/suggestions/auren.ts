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
      kind: 'check',
      title: 'Where does your Tough feat come from?',
      text: [
        [
          'Tough gives you 12 of the 61 hit points on your level 6 sheet, but we can’t find what gave you the feat. Your background gave you Rune Shaper. Your fourth artificer level gave you +2 Intelligence. The Warforged traits don’t include a feat (Humans do get an extra one, so it’s easily mixed up).',
        ],
      ],
      options: [
        {
          label: 'I got it another way',
          about: [['Write how in the box below, and everything stays as it is.']],
        },
        {
          label: 'Keep Tough instead of the +2 Intelligence',
          about: [
            [
              '61 hit points, and Intelligence 16 instead of 18. Your spells and gauntlets hit a little less often: 1 lower on the die.',
            ],
          ],
        },
        {
          label: 'Keep Intelligence 18 and drop Tough',
          about: [['49 hit points, and your spells and gauntlets stay as they are.']],
        },
      ],
    },
  ],
})
