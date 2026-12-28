import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'One evening of truce',
  location: refs.locations.the_last_rivet,
  battleMaps: [refs.locations.the_last_rivet],
  illustrations: ['/assets/scenes/one-evening-of-truce.webp'],
  npcs: [refs.npcs.ilsa_corrow],
  setup: [
    [
      'Only if ',
      refs.pcs.cassian_veyl,
      ' accepts the truce ',
      refs.npcs.ilsa_corrow,
      ' offers on the linked page (',
      refs.scenes.the_bard_s_new_song,
      '). Play it on a quiet evening of his choice, not on the evening of ',
      refs.scenes.fix_s_last_delivery,
      '. She picks the place: ',
      refs.locations.the_last_rivet,
      ', at the same corner table. If the party has left ',
      refs.locations.rustmoor,
      ', any crowded tavern will do.',
    ],
    [
      'She means it. There are no tricks, no poison and nobody waiting outside. She wants a great evening with someone who understands her a little, and she never forgets who he is. The bounty still stands, and after tonight they are enemies again.',
    ],
    [
      'It is a scene for two. Keep it to a quarter of an hour, or let the others sit in the tavern and pretend not to watch.',
    ],
  ],
  beats: [
    {
      title: 'The same table',
      illustrations: ['/assets/scenes/one-evening-of-truce.webp'],
      lines: [
        {
          do: [
            [
              refs.npcs.ilsa_corrow,
              ' is there first, without a disguise. She has the chair with its back to the wall and a view of the door. Two drinks are on the table, and she has pushed one across to the empty chair.',
            ],
          ],
        },
        {
          speaker: refs.npcs.ilsa_corrow,
          say: [
            ['You came. I had a whole speech ready for if you didn’t.'],
            ['Pick whichever glass you like. I’d swap them too, if I were you.'],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiMagnifyingGlass',
          when: [['He checks the drinks, the room or her intentions.']],
          response: [
            [
              'Nothing is wrong with any of them. She waits patiently, and rather enjoys being checked.',
            ],
          ],
        },
        {
          icon: 'gi/GiHoodedFigure',
          when: [['His friends are here, hidden or not.']],
          response: [
            [
              'She has already seen them. She lifts her glass in their direction: “Tell them the stew is good.” It changes nothing, as long as nobody draws a weapon.',
            ],
          ],
        },
      ],
    },
    {
      title: 'High card asks',
      lines: [
        {
          do: [
            [
              'She lays a deck of cards between them. They each draw one. The high card asks a question, and the other tells the truth or drinks.',
            ],
          ],
        },
        {
          note: [
            [
              'Draw real cards at the table, or roll a d20 each. Three to five rounds is plenty. These are her questions, in the order she gets to ask them.',
            ],
          ],
        },
        {
          speaker: refs.npcs.ilsa_corrow,
          say: [['When you were lying there on the bridge, was anybody talking to you?']],
        },
        {
          speaker: refs.npcs.ilsa_corrow,
          say: [
            ['If it had been me on that floor, would you have let your paladin make that deal?'],
          ],
        },
        {
          speaker: refs.npcs.ilsa_corrow,
          say: [['What would you be doing tonight, if nobody wanted you dead?']],
        },
        {
          note: [
            [
              'The first one comes close to the voice he hears, which the other players do not know about. Leave it to his player what he says.',
            ],
            [
              'She answers small things honestly: that she was scared on the bridge, that she hates losing a ship, that she has not laughed in weeks. About ',
              refs.npcs.the_father,
              ', ',
              refs.pcs.jim,
              ', the bounty or how the Hand found them, she drinks. Why she joined ',
              refs.organizations.the_eyeless_hand,
              ' is not decided, so she drinks to that too.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiConversation',
          when: [['He asks her to leave the Hand, or to change sides.']],
          response: [
            [
              refs.npcs.ilsa_corrow,
              ': “You’re sweet. No.” She likes that he asked, and her answer never changes.',
            ],
          ],
        },
        {
          icon: 'gi/GiPuzzle',
          when: [['He asks why it is only him and ', refs.pcs.devan, ' on the list.']],
          response: [['She looks at him for a while, almost says something, and drinks.']],
        },
        {
          icon: 'gi/GiTakeMyMoney',
          when: [['He asks why she does not collect the 8,000 gold herself, tonight.']],
          response: [[refs.npcs.ilsa_corrow, ': “Because I said I wouldn’t. Ask me tomorrow.”']],
        },
      ],
    },
    {
      title: 'She does not close an eye',
      lines: [
        {
          do: [
            [
              'The tavern empties around them. When the last candle on the table is nearly out, she puts on her coat. However good the evening was, she does not stay the night: she would never close an eye near him.',
            ],
          ],
        },
        {
          speaker: refs.npcs.ilsa_corrow,
          say: [
            ['That was a great evening. I mean it.'],
            ['Get some sleep, handsome. One of us should.'],
          ],
        },
        {
          do: [['She walks out through the front door without looking back.']],
        },
        {
          note: [
            [
              'The pages still work, and each keeps their own. The next time they meet, she fights as hard as ever. That is the point of this evening: when they have to kill her, it should cost him something.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiWalk',
          when: [['He, or one of his friends, follows her.']],
          response: [
            [
              'Two streets on she stops with her back to them: “It’s still tonight.” If they turn around, the truce holds. If they do not, a Misty Step later she is gone.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The truce breaks',
      onlyIf: [['The party attacks ', refs.npcs.ilsa_corrow, ' during the evening.']],
      lines: [
        {
          do: [
            [
              'She looks at ',
              refs.pcs.cassian_veyl,
              ', not at whoever drew first. She kept her word and brought nobody.',
            ],
          ],
        },
        {
          note: [['Her page stays silent from then on.']],
        },
      ],
      fight: {
        opponents: [
          {
            creature: refs.npcs.ilsa_corrow,
            count: 1,
            plan: [
              [
                'She fights her way out, as in “You want to fight? Here?” in ',
                refs.scenes.the_bard_s_new_song,
                ': Shield and Counterspell to stay on her feet, then Misty Step to the door. She does not cast Fireball or Cone of Cold in a full room.',
              ],
            ],
          },
        ],
      },
    },
  ],
})
