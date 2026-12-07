import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'We hope you’ll be back',
  location: refs.locations.the_abyss,
  illustrations: ['/assets/scenes/we-hope-you-ll-be-back.webp'],
  npcs: [refs.npcs.caves_of_steel_fisher],
  setup: [
    [
      'The morning after ',
      refs.scenes.stories_on_the_stage,
      '. The party may spend only the one night in ',
      refs.locations.the_caves_of_steel,
      ': tonight is the full moon, when the master comes. They fly on this morning and reach ',
      refs.locations.rustmoor,
      ' as the full moon rises, so they miss the master’s visit.',
    ],
  ],
  beats: [
    {
      title: 'We hope you’ll be back',
      illustrations: ['/assets/scenes/we-hope-you-ll-be-back.webp'],
      lines: [
        {
          do: [
            ['The next morning, after their one night, the people gather to see the party off.'],
          ],
        },
        {
          speaker: refs.npcs.caves_of_steel_fisher,
          say: [
            [
              'It will be a full moon tonight. The master will come, and will eat you if you stay. You better not stay.',
            ],
            ['Please send more storytellers! We hope you’ll be back!'],
          ],
        },
        {
          do: [['They wave the party goodbye and disappear beneath the surface.']],
        },
      ],
    },
  ],
  outcomes: [
    {
      icon: 'gi/GiWalk',
      when: [['They want to stay another night.']],
      response: [
        [
          'The people will not have it. They usher the party to the subships and make them leave: “Not during full moons, then the master comes to eat!”',
        ],
      ],
    },
    {
      icon: 'gi/GiFeatheredWing',
      when: [['They leave the Caves and fly on.']],
      response: [
        [
          'With their bearings back, they reach ',
          refs.locations.rustmoor,
          ' in the evening. Run ',
          refs.scenes.bob_returns_cassian_s_ring,
          '.',
        ],
      ],
    },
  ],
})
