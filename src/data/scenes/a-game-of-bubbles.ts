import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'A game of Bubbles',
  location: refs.locations.the_grand_hall,
  alternateLocations: [refs.locations.the_caves_of_steel],
  npcs: [refs.npcs.caves_of_steel_fisher],
  setup: [
    [
      'A small optional scene for any time during the visit to ',
      refs.locations.the_caves_of_steel,
      ', between the other scenes. It fits best after ',
      refs.scenes.stories_on_the_stage,
      ', when the party has pearls to play with. Before that, they can stake stories instead.',
    ],
    [
      'The tone is upbeat but oppressed. The people have very, very little, but they live as happily as they can, and they want the party at their table.',
    ],
  ],
  beats: [
    {
      title: 'Dice on the balcony',
      lines: [
        {
          do: [
            [
              'A small group of fishers sit round a low table on one of the balconies. Shells rattle on the table: they are shaking dice under them. They spot the party, and every one of them waves them over.',
            ],
          ],
        },
        {
          speaker: refs.npcs.caves_of_steel_fisher,
          say: [
            [
              'Come, sit, sit! Play Bubbles with us. We’ll teach you. Nobody minds losing, we just like the company.',
            ],
          ],
        },
        {
          note: [
            [
              'Play ',
              refs.games.bubbles,
              ' for as long as the table likes. The fishers love explaining the rules, cheer every good bluff, and lose their pearls happily.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiConversation',
          when: [['A player has no pearls left, or none yet.']],
          response: [
            [
              'The table is delighted: they stake a story instead. For every die they lose, they tell the fishers something true about the world outside.',
            ],
          ],
        },
      ],
    },
  ],
})
