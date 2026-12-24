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
          'A level 2 wizard has 8 spells in their book. We only know five of yours: Grease, Tasha’s Hideous Laughter, Shield, Protection from Evil and Good, and Feather Fall. Which three are missing? If you never picked them, choose three level 1 wizard spells now.',
        ],
      ],
      options: [
        { label: 'I’ll name them', about: [['Write the three in the box below.']] },
        { label: 'Suggest three for me', about: [['We show you first.']] },
      ],
    },
    {
      key: 'rune',
      kind: 'check',
      title: 'Which rune does Auren carry?',
      text: [
        [
          'Your Rune Shaper feat gives you one rune at this level, with one free spell. Your sheet lists the free spells of more than one rune. Which do you keep?',
        ],
      ],
      options: [
        {
          label: 'Mountain rune: Entangle',
          about: [['Plants grab everyone in an area and hold them.']],
        },
        {
          label: 'Frost rune: Armor of Agathys',
          about: [
            [
              refs.rules.temporary_hit_points,
              ' that freeze whoever hits you. Works well for someone in the front line.',
            ],
          ],
          recommended: true,
        },
        { label: 'Another one', about: [['Write which one in the box below.']] },
      ],
    },
    {
      key: 'artificer-version',
      kind: 'choice',
      title: 'Move to the new artificer?',
      text: [
        [
          'The group plays by the 2024 rules, but Auren’s artificer still comes from the older book. The new version replaces infusions with magic items you make, and changes some of your armour’s powers. We would do the work for you.',
        ],
      ],
      options: [
        {
          label: 'Yes, at level 6',
          about: [['We show you what changes before it does.']],
          recommended: true,
        },
        { label: 'Keep the old one' },
        { label: 'Tell me more first' },
      ],
    },
    {
      key: 'tough',
      kind: 'check',
      title: 'Where does your Tough feat come from?',
      text: [
        [
          'Tough gives you 10 of your 51 hit points, but we can’t find what gave you the feat. Your background gives you Rune Shaper, and the Warforged traits on your sheet don’t include a feat (Humans do get an extra one, so it’s easily mixed up).',
        ],
        [
          'If nothing else gave it to you, you can still keep it: your fourth artificer level comes with a feat, and Tough can be that one. Until level 6 nothing changes.',
        ],
      ],
      options: [
        { label: 'I got it another way', about: [['Write how in the box below.']] },
        {
          label: 'Artificer at level 6, and keep Tough',
          about: [
            ['61 hit points. Tough is that level’s feat, so your ability scores don’t go up.'],
          ],
        },
        { label: 'Wizard at level 6, and drop Tough', about: [['48 hit points.']] },
      ],
    },
  ],
})
