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
      title: 'Where to?',
      lines: [
        {
          do: [['Let them wonder where to go. Bring in the crow once they have talked it over.']],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiPointing',
          when: [['They remember the direction south.']],
          response: [
            [
              'That is ',
              refs.events.n2_e199,
              '. The fortress escaped south too (',
              refs.events.n2_e231,
              '). It is the way they need to go anyway.',
            ],
          ],
        },
        {
          icon: 'gi/GiCrossedSwords',
          when: [['They are keen to fight.']],
          response: [['Let them make plans. The crow gets there first.']],
        },
        {
          icon: 'gi/GiShipBow',
          when: [
            ['They want to follow ', refs.vehicles.the_flying_whale, ', which is heading north.'],
          ],
          response: [
            [
              'Let them turn north. The crow catches up with them on the way: the guildhall is in the other direction. Coming close to her is still as dangerous as in ',
              refs.scenes.leaving_the_sky_islands,
              '.',
            ],
            [
              'If they keep following her anyway, they lose her in ',
              refs.scenes.the_mist_storm,
              '.',
            ],
          ],
        },
      ],
    },
    {
      title: 'A crow on the rail',
      lines: [
        {
          do: [
            [
              'A black speck comes after the ship from ',
              refs.locations.nimbus,
              ', flapping hard. ',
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
              '? Then go to a guildhall. The nearest one is in ',
              refs.locations.rustmoor,
              ', south from here.',
            ],
          ],
        },
        {
          note: [[refs.locations.rustmoor, ' is the one thing he must get across.']],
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
              '“South. Over the water. I am a crow, not a map.” Keep it vague: they lose their bearings in ',
              refs.scenes.the_mist_storm,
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
      when: [['They set course, south or anywhere else.']],
      response: [
        [
          'Run ',
          refs.scenes.the_mist_storm,
          ', which brings them down to ',
          refs.scenes.a_fleet_on_an_empty_sea,
          ' whichever way they fly. The way to ',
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
