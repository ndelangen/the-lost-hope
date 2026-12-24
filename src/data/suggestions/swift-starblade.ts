import { refs } from '#/data/generated/refs.ts'
import { create } from '#/definitions/suggestion.ts'

export default create({
  pc: refs.pcs.swift_starblade,
  suggestions: [
    {
      key: 'shortbow',
      kind: 'idea',
      title: 'Swap your longbow for a shortbow',
      text: [
        [
          'Your longbow misses a lot, and there’s a reason: rogues aren’t trained with it, so you only get +3 to hit. You did choose longbow for weapon mastery, but that doesn’t train you in it.',
        ],
      ],
      options: [
        {
          label: 'Swap to a shortbow',
          about: [
            [
              'You hit at +6 instead of +3, so against ',
              refs.rules.armor_class,
              ' 15 you hit 6 times out of 10 instead of 4 or 5. It costs 25 gold.',
            ],
            [
              'Choose shortbow for weapon mastery too: when you hit someone, you have ',
              refs.rules.advantage,
              ' on your next attack against them, and that sets up Sneak Attack.',
            ],
            ['The catch: 1d6 damage instead of 1d8, and a normal range of 80 feet instead of 150.'],
          ],
          recommended: true,
        },
        {
          label: 'Keep the longbow',
          about: [['Only better when your target is more than 80 feet away.']],
        },
      ],
    },
  ],
})
