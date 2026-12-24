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
      key: 'rune',
      kind: 'choice',
      title: 'Which one rune does Auren carry?',
      text: [
        [
          'Rune Shaper gives you one rune until level 9. Your D&D Beyond sheet has the free spells of three: Fire, Stone and Storm. The sheet in this app still shows two older ones, and we’ll change it to the rune you pick. You cast your rune’s spell for free once per ',
          refs.rules.long_rest,
          ', and after that with a spell slot. Each time you gain a level you may swap it.',
        ],
      ],
      options: [
        {
          label: 'Fire rune: Burning Hands',
          about: [
            [
              '3d6 fire damage to everyone in a 15-foot cone, or half if they dodge. The only one of the three that your artificer side can’t already cast.',
            ],
          ],
          recommended: true,
        },
        {
          label: 'Stone rune: Sanctuary',
          about: [
            [
              'Protects a friend: enemies must make a Wisdom save before they can attack them. You can also prepare this as an artificer.',
            ],
          ],
        },
        {
          label: 'Storm rune: Thunderwave',
          about: [
            [
              '2d8 thunder damage around you, and it pushes people away. Your armour already gives you this spell, so you’d only gain one free cast.',
            ],
          ],
        },
        {
          label: 'Another one',
          about: [
            [
              'For example the Frost rune: Armor of Agathys gives you 5 ',
              refs.rules.temporary_hit_points,
              ' and deals 5 cold damage to whoever hits you up close. Write yours in the box below.',
            ],
          ],
        },
      ],
    },
    {
      key: 'artificer-version',
      kind: 'choice',
      title: 'Move to the new artificer?',
      text: [
        [
          'The group plays by the 2024 rules, but Auren’s artificer still comes from the older book. You can move to the new one. We would do the work and show you the result first.',
        ],
      ],
      options: [
        {
          label: 'Yes, move to the new one',
          about: [
            [
              'Better: instead of infusions you make real magic items after a long rest, two at a time from four plans. You can make small tools and gear on the spot. You can switch between armour models, and there is a third one that makes you Large.',
            ],
            [
              'Worse: the Guardian’s ',
              refs.rules.temporary_hit_points,
              ' only work once you are at half your hit points or lower. In return there’s no limit to how often. You also prepare 5 artificer spells instead of 6.',
            ],
          ],
          recommended: true,
        },
        {
          label: 'Keep the old one',
          about: [['Nothing changes. It still works fine next to the 2024 rules.']],
        },
        { label: 'Tell me more first', about: [['Write what you want to know in the box below.']] },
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
    {
      key: 'infusion-slot',
      kind: 'idea',
      title: 'You can have one more infusion working',
      text: [
        [
          'You may have two infusions in use, and only Enhanced Defense is, on your scale mail. After a ',
          refs.rules.long_rest,
          ' you can add one of the other three you know. If you move to the new artificer, you choose magic items instead, and Goggles of Night is one of them.',
        ],
      ],
      options: [
        {
          label: 'Goggles of Night',
          about: [
            ['You see 60 feet in the dark. Warforged can’t do that, so now you need a light.'],
          ],
          recommended: true,
        },
        {
          label: 'Enhanced Weapon',
          about: [
            [
              '+1 to hit and damage with your light crossbow. For your Thunder Gauntlets the rules aren’t clear, so ask Norbert first.',
            ],
          ],
        },
        {
          label: 'Mind Sharpener',
          about: [
            [
              'Four times, when you would lose ',
              refs.rules.concentration,
              ', you keep it. It goes on armour, so Enhanced Defense moves to your shield. Your ',
              refs.rules.armor_class,
              ' stays 20.',
            ],
          ],
        },
        { label: 'Leave it as it is' },
      ],
    },
  ],
})
