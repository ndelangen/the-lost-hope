import { refs as libraryRefs } from '#/data/generated/library-refs.ts'
import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'Stories on the stage',
  location: refs.locations.the_grand_hall,
  illustrations: [
    '/assets/scenes/a-fleet-on-an-empty-sea-devan-on-stage.webp',
    '/assets/scenes/a-fleet-on-an-empty-sea-pearls.webp',
  ],
  npcs: [refs.npcs.caves_of_steel_fisher, refs.npcs.auntie_sloo],
  setup: [
    [
      'The feast of ',
      refs.scenes.welcomed_like_royalty,
      ' is over, and the whole of ',
      refs.locations.the_caves_of_steel,
      ' gathers in the Grand Hall to listen.',
    ],
    [
      'This is the real job of the visit: get the players telling their characters’ stories, backgrounds included. The people pay for every story they hear.',
    ],
  ],
  beats: [
    {
      title: 'On the stage',
      illustrations: [
        '/assets/scenes/a-fleet-on-an-empty-sea-devan-on-stage.webp',
        '/assets/scenes/a-fleet-on-an-empty-sea-pearls.webp',
      ],
      lines: [
        {
          do: [
            [
              'After the meal, the hall goes quiet. On a stage stands one luxurious chair, super comfortable, made of mermaid bones, mermaid leather and mermaid hair: super intricate, sublime artwork.',
            ],
            [
              'One by one, each party member is asked to come up and sit in it, and tell their story.',
            ],
            [
              'The entire cave is listening, every one of its people, in complete silence, captivated by the story.',
            ],
          ],
        },
        {
          speaker: refs.npcs.caves_of_steel_fisher,
          say: [
            [
              'Tell us about you! Where did you grow up? What troubled you? Where are you now in life, and what do you want to do with the rest of it?',
            ],
            ['And it has to be real, mind! Your true story, nothing made up. We can always tell.'],
          ],
        },
        {
          note: [
            [
              'They have been shut in here for centuries. They never get news except from travellers, and travellers are very few, so every story is a treasure to them. They listen to every word.',
            ],
            [
              'Ask for background stories most of all: childhood, troubles, where the character is in life, and what they want from the rest of it. Let each player have the stage to themselves, and give the quiet ones time.',
            ],
            [
              'The people keep pressing for real stories, true ones, not tall tales. That is the hidden aim: the characters tell their true backstories, and the rest of the party hears them too, often for the first time. If a story sounds made up, the crowd calls out for the true one.',
            ],
            [
              'When a player tells a real, character-defining story, that character gains a level. A short anecdote earns pearls, not the level.',
            ],
            ['What the party tells them is all the people will ever have of the outside.'],
            ['Keep time, and rate each story as it is told.'],
          ],
        },
        {
          speaker: refs.npcs.auntie_sloo,
          say: [
            [
              'And remember, dears: the whole cave votes! Whoever tells the truest story, the one we love best, wins the special prize.',
            ],
          ],
        },
        {
          note: [
            [
              'Say this before the first story, so the players know it is a popularity contest and play to the crowd.',
            ],
            [
              'To run the vote, score each story from 1 to 10 as it is told: how true and personal it was, how much it moved the table, how much it showed the character. When everyone has told theirs, the cave cheers for each storyteller in turn, loudest for the highest score. On a tie, each tied player rolls a d20 and the highest roll gets the loudest cheer.',
            ],
          ],
        },
        {
          do: [
            [
              refs.npcs.auntie_sloo,
              ' writes every story into her big book as it is told. Then each party member gets a sack of pearls from her, as thanks for their wonderful story. The better the story, the more pearls: up to 20 for a perfect one. Each is a ',
              libraryRefs.equipment.pearl,
              '.',
            ],
            [
              'Then the cave cheers for its favourite storyteller, and the winner gets the special prize from ',
              refs.npcs.auntie_sloo,
              ': 10 extra pearls on top of their sack.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Dice after the show',
      lines: [
        {
          do: [
            [
              'As the hall empties, a few fishers round a low table on the first balcony wave the party over. Shells rattle on the table: they are shaking dice under them.',
            ],
          ],
        },
        {
          speaker: refs.npcs.caves_of_steel_fisher,
          say: [
            [
              'You’ve got pearls now! Come, sit, play Bubbles with us. We’ll teach you. Nobody minds losing, we just like the company.',
            ],
          ],
        },
        {
          note: [
            [
              'Optional, and as short as the table likes: a round or two of ',
              refs.games.bubbles,
              ' before bed. The fishers love explaining the rules, cheer every good bluff, and lose their pearls happily.',
            ],
          ],
        },
      ],
    },
  ],
  outcomes: [
    {
      icon: 'gi/GiNightSleep',
      when: [['The stories are told and the hall empties.']],
      response: [
        [
          'The party sleeps their one night in the Caves. In the morning, run ',
          refs.scenes.we_hope_you_ll_be_back,
          '.',
        ],
      ],
    },
  ],
})
