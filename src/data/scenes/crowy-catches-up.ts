import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'Crowy catches up',
  location: refs.locations.little_purple_decks,
  npcs: [refs.npcs.crowy],
  setup: [
    [
      'Follows ',
      refs.scenes.leaving_the_sky_islands,
      ', as ',
      refs.vehicles.little_purple,
      ' leaves the sky islands after ',
      refs.events.n2_e233,
      '. ',
      refs.npcs.crowy,
      ' flies to them and tells them where the nearest guildhall of the ',
      refs.organizations.adventurers_guild,
      ' is: ',
      refs.locations.rustmoor,
      '.',
    ],
    [
      refs.npcs.onana_tempest,
      ' sent the party to ',
      refs.npcs.light_13th_marshal,
      ' in ',
      refs.events.n2_e232,
      ' but never said how to reach him. This gives them a heading.',
    ],
    ['Everything he says here is a draft: say it in your own words.'],
  ],
  beats: [
    {
      title: 'A crow on the rail',
      lines: [
        {
          do: [
            [
              'The islands shrink behind the ship. A black speck comes after her, flapping hard. ',
              refs.npcs.crowy,
              ' lands on the rail, badly out of breath and badly offended.',
            ],
          ],
        },
        {
          speaker: refs.npcs.crowy,
          say: [
            ['You left. Without me. Do you know how far that is, for a crow?'],
            [
              'You want ',
              refs.npcs.light_13th_marshal,
              '? Then go to a guildhall. The nearest one is south, in ',
              refs.locations.rustmoor,
              '.',
            ],
          ],
        },
        {
          note: [
            [
              refs.locations.rustmoor,
              ' is the one thing he must get across. He was last seen aboard ',
              refs.vehicles.little_purple,
              ' in ',
              refs.events.n2_e220,
              '. Where he has been since is not settled.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiConversation',
          when: [['They ask how he knows, or what the guildhall is like.']],
          response: [
            [
              'He can talk to ',
              refs.npcs.light_13th_marshal,
              ' whenever he likes. “Still under construction. It will be operational soon, though. Good choice.” That is all he knows.',
            ],
          ],
        },
        {
          icon: 'gi/GiPathDistance',
          when: [['They ask how far it is.']],
          response: [
            [
              '“South. Over the water. I am a crow, not a map.” Keep it vague: at dusk they lose their bearings, which leads into ',
              refs.scenes.a_fleet_on_an_empty_sea,
              '.',
            ],
          ],
        },
      ],
    },
  ],
  outcomes: [
    {
      icon: 'gi/GiPathDistance',
      when: [['They set course south.']],
      response: [
        [
          'Run ',
          refs.scenes.a_fleet_on_an_empty_sea,
          ': the way to ',
          refs.locations.rustmoor,
          ' crosses ',
          refs.locations.the_marshal_s_waters,
          ', and the fishing fleet of ',
          refs.locations.the_caves_of_steel,
          ' is the stop on the way.',
        ],
      ],
    },
  ],
})
