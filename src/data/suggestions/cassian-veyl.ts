import { refs } from '#/data/generated/refs.ts'
import { create } from '#/definitions/suggestion.ts'

export default create({
  pc: refs.pcs.cassian_veyl,
  suggestions: [
    {
      key: 'armor-class',
      kind: 'check',
      title: 'Is your AC 15 or 16?',
      text: [
        [
          'Your sheet says 16. Mage Armor and your Dexterity make 15. We think the extra point came from the Cloak of Protection you lost.',
        ],
      ],
      options: [
        { label: 'It’s 15 now', recommended: true },
        { label: 'It’s 16', about: [['Write what gives you the extra point in the box below.']] },
      ],
    },
  ],
})
