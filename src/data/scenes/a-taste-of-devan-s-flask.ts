import { refs as libraryRefs } from '#/data/generated/library-refs.ts'
import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'A taste of Devan’s flask',
  location: refs.locations.the_grand_hall,
  npcs: [refs.npcs.caves_of_steel_fisher, refs.npcs.auntie_sloo, refs.npcs.dobb, refs.npcs.nessa],
  setup: [
    [
      'A small optional scene, only if ',
      refs.pcs.devan,
      ' pulls out his ',
      refs.items.flask_of_never_ending_booze,
      ' during the visit to ',
      refs.locations.the_caves_of_steel,
      '. The people here have never tasted any drink but their own.',
    ],
    [
      'The secret: ',
      refs.npcs.dobb,
      ' is watching. He thinks a drink nobody here has ever tasted is just the thing to win ',
      refs.npcs.nessa,
      '.',
    ],
  ],
  beats: [
    {
      title: 'They ask',
      lines: [
        {
          do: [
            [
              'A fisher sniffs the air, puts down their cup of seaweed drink and leans in. The benches around ',
              refs.pcs.devan,
              ' go quiet.',
            ],
          ],
        },
        {
          speaker: refs.npcs.caves_of_steel_fisher,
          say: [
            ['What is that? It doesn’t smell of fish at all! Could I have a taste? Just a drop?'],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiBeerStein',
          when: [['He pours.']],
          response: [
            [
              'The fisher drinks, says nothing for a long moment, and wipes away a tear. Then every cup in reach is held out. When they see that the flask does not run dry, the whole balcony gasps.',
            ],
          ],
        },
        {
          icon: 'gi/GiCancel',
          when: [['He keeps it to himself.']],
          response: [['They nod and smile, and keep looking at the flask.']],
        },
      ],
    },
    {
      title: 'They barter',
      lines: [
        {
          speaker: refs.npcs.auntie_sloo,
          say: [
            [
              'Now, dear. You can get another one of those up there, can’t you? We can’t. Ten pearls for it?',
            ],
          ],
        },
        {
          note: [['Each is a ', libraryRefs.equipment.pearl, '.']],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiTakeMyMoney',
          when: [['He sells it.']],
          response: [
            [
              'The hall cheers. The flask stays in the Caves for good, and the rest of this scene does not happen.',
            ],
          ],
        },
        {
          icon: 'gi/GiConversation',
          when: [['He would rather play for it.']],
          response: [['Run ', refs.scenes.a_game_of_bubbles, ', with the flask as his stake.']],
        },
        {
          icon: 'gi/GiCancel',
          when: [['He says no.']],
          response: [
            [
              refs.npcs.auntie_sloo,
              ' pats his hand and lets it go. Play the rest of the evening, then the next beat once the party is asleep.',
            ],
          ],
        },
      ],
    },
    {
      title: 'A hand in the dark',
      onlyIf: [['He still has the flask when the party goes to sleep.']],
      lines: [
        {
          do: [
            [
              refs.npcs.dobb,
              ' creeps in on bare webbed feet and reaches for the flask. He has never stolen anything, and he is terrible at it.',
            ],
          ],
        },
        {
          note: [
            [
              'Ask ',
              refs.pcs.devan,
              ' for a Wisdom (',
              refs.rules.perception,
              ') check, DC 12. Either way ',
              refs.npcs.dobb,
              ' gets caught: the roll only decides when.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiHand',
          when: [['The check succeeds.']],
          response: [
            [
              'He wakes with ',
              refs.npcs.dobb,
              '’s hand on the flask. ',
              refs.npcs.dobb,
              ' freezes, and does not let go.',
            ],
          ],
        },
        {
          icon: 'gi/GiNightSleep',
          when: [['The check fails.']],
          response: [
            [
              'In the morning the flask is gone. It is easy to find: ',
              refs.npcs.dobb,
              ' sits in the Grand Hall with it, very drunk, beside a ',
              refs.npcs.nessa,
              ' who is not impressed: “That’s a thing, Dobb. Not a story.”',
            ],
          ],
        },
      ],
    },
    {
      title: 'One last barter',
      onlyIf: [[refs.npcs.dobb, ' is caught.']],
      lines: [
        {
          speaker: refs.npcs.dobb,
          say: [
            [
              'I’m sorry! I’m sorry. I only wanted to bring her something new. But… since we’re talking. What would you take for it?',
            ],
          ],
        },
        {
          note: [
            [
              'His last offer is the only treasure he has: the ',
              refs.items.shell_of_the_hundredth_ask,
              '. He offers it as a keepsake with a story, not as magic.',
            ],
            ['He never fights, and nobody defends what he did.'],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiShakingHands',
          when: [['Devan takes the trade.']],
          response: [
            [
              refs.npcs.dobb,
              ' hands over the shell and hugs him. The flask stays in the Caves for good.',
            ],
          ],
        },
        {
          icon: 'gi/GiCancel',
          when: [['Devan wants the flask back.']],
          response: [
            [
              refs.npcs.dobb,
              ' gives it back at once, ashamed, and asks him not to tell ',
              refs.npcs.auntie_sloo,
              '. He does not try again.',
            ],
          ],
        },
        {
          icon: 'gi/GiEternalLove',
          when: [['Someone gives him a story for ', refs.npcs.nessa, ' instead.']],
          response: [
            [
              'That is what she wanted all along. Play it as in ',
              refs.scenes.welcomed_like_royalty,
              ': she says yes.',
            ],
          ],
        },
      ],
    },
  ],
})
