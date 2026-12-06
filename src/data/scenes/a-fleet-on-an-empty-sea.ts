import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'A fleet on an empty sea',
  location: refs.locations.the_caves_of_steel,
  alternateLocations: [refs.locations.the_marshal_s_waters],
  illustrations: [
    '/assets/scenes/a-fleet-on-an-empty-sea.webp',
    '/assets/scenes/a-fleet-on-an-empty-sea-subship.webp',
  ],
  npcs: [refs.npcs.caves_of_steel_fisher, refs.npcs.skipper_gubb, refs.npcs.pell],
  setup: [
    [
      'The party is in their airship over a giant ocean with no land in sight. This is their first contact with ',
      refs.locations.the_caves_of_steel,
      ' and the people of ',
      refs.npcs.the_11th_marshal,
      '.',
    ],
    [
      'The tone is upbeat but oppressed. The people have very, very little, but they live as happily as they can, welcome the party warmly, and should come across as innocent bystanders.',
    ],
    [
      'This is what happens next once the party leaves the sky islands, however they leave. Usually that is aboard ',
      refs.vehicles.little_purple,
      ', or aboard ',
      refs.vehicles.ride_the_lightning,
      ' if they ran off with her: dusk, bearings lost, and the ship drifts out over open sea. If they leave some other way, they still end up flying over this ocean.',
    ],
    [
      'Play it as a short visit, about one session: the catch here, then ',
      refs.scenes.welcomed_like_royalty,
      ', ',
      refs.scenes.stories_on_the_stage,
      ' and ',
      refs.scenes.we_hope_you_ll_be_back,
      '. The party leaves with the puzzle of the laws unsolved and a reason to come back.',
    ],
    [
      'The party may spend one night, then must leave: the next night is the full moon, when the master comes. They fly on that morning and reach ',
      refs.locations.rustmoor,
      ' as the full moon rises, so they miss the master’s visit.',
    ],
  ],
  beats: [
    {
      title: 'Strange ships below',
      illustrations: ['/assets/scenes/a-fleet-on-an-empty-sea.webp'],
      lines: [
        {
          do: [
            [
              'Nothing but water, for hours. Then a fishing fleet on the surface: riveted iron hulls, working decks, no masts. Some of them sit low in the water, as if they could go under.',
            ],
            [
              'Above the fleet, the air tears open: a portal hangs in the sky. Barrels tumble out of it, one after another, and splash down among the ships. Then the portal closes.',
            ],
            [
              'The fishers cheer and haul the barrels in. Then they see the airship, wave flags and their arms, and shout up at it.',
            ],
          ],
        },
        {
          speaker: refs.npcs.caves_of_steel_fisher,
          say: [['Dust day! And visitors! Come down! Come meet us! We’re friendly!']],
        },
        {
          note: [
            [
              'The barrels are a delivery of Arcane Dust for ',
              refs.locations.the_caves_of_steel,
              '. This is the hook: after the question of ',
              refs.npcs.onana_tempest,
              ' about Arcane Dust, the players should want a closer look. It works even when the crystal of ',
              refs.vehicles.little_purple,
              ' is fully charged.',
            ],
            [
              refs.npcs.light_13th_marshal,
              ' sends the barrels: he supplies Arcane Dust to the marshals and to no one else. The portal is one of his: only he can establish portals. Nobody comes through it and no ship drops the barrels, so there is nothing to chase.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiAirZigzag',
          when: [['They fly at the portal, or try to go through it.']],
          response: [
            [
              'It snaps shut before they reach it, and the sky is empty again. Below, the fishers are still waving.',
            ],
          ],
        },
        {
          icon: 'gi/GiConversation',
          when: [['They ask the fishers about the barrels.']],
          response: [
            [
              '“It’s the fuel for the machines, the subships and the powerplant. Otherwise we’d be without heat, light and fish!”',
            ],
            ['“We get a delivery every two weeks or so.”'],
          ],
          followUps: [
            {
              icon: 'gi/GiPointing',
              when: [['They ask where it comes from.']],
              response: [['“We don’t know, the master arranged this.”']],
            },
            {
              icon: 'gi/GiStandingPotion',
              when: [['They ask whether the people ever use it as a drug.']],
              response: [['“No, that’s forbidden by the master.”']],
              followUps: [
                {
                  icon: 'gi/GiConversation',
                  when: [['They press the point.']],
                  response: [
                    [
                      '“Of course some have tried it, but we actually like being connected. People who take it retreat from society, and sometimes lose their memories, or have them twisted.”',
                    ],
                  ],
                },
              ],
            },
          ],
        },
        {
          icon: 'gi/GiShipBow',
          when: [['They choose to land.']],
          response: [['Play on: the fishers bring them alongside.']],
        },
        {
          icon: 'gi/GiFalling',
          when: [['They fly on past the fleet anyway.']],
          response: [
            [
              'The magical crystal of ',
              refs.vehicles.little_purple,
              ' overheats, or whatever drives the ship they are on breaks down. They have to set down on the water to let it cool, right beside the fleet.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Alongside the fleet',
      illustrations: ['/assets/scenes/a-fleet-on-an-empty-sea-subship.webp'],
      lines: [
        {
          speaker: refs.npcs.caves_of_steel_fisher,
          say: [
            ['Visitors! From the outside?'],
            [
              'Come down with us, come home with us! There will be a feast. We want to hear everything.',
            ],
          ],
        },
        {
          speaker: refs.npcs.skipper_gubb,
          say: [
            [
              'Welcome aboard! Meet my crew: every one of them family. Come on, we’ll show you the harpoons!',
            ],
          ],
        },
        {
          speaker: refs.npcs.caves_of_steel_fisher,
          say: [
            [
              'Something huge went over yesterday, north, in the clouds. Bigger than any whale. Sadly it didn’t stop to tell stories.',
            ],
          ],
        },
        {
          note: [
            [
              'Say it whether or not the party is chasing the flying fortress: it keeps ',
              refs.pcs.jim,
              ' in view. Asked, the fishers point the way it went.',
            ],
          ],
        },
        {
          note: [
            [
              'Their welcome is sincere. Every ship here is a ',
              refs.vehicles.caves_of_steel_subship,
              ', and the only way into the Caves is underwater, so the airship has to stay behind.',
            ],
          ],
        },
        {
          do: [
            [
              'Among the fish in the nets is something that is not a fish: a sentient sea creature, alive, bound, and looking straight at the party.',
            ],
          ],
        },
        {
          note: [
            [
              'Besides their own food, the fleet hunts sentient creatures to feed to ',
              refs.npcs.the_11th_marshal,
              '. They cannot help it: it is an order.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiOpenGate',
          when: [['They set the catch free.']],
          response: [
            [
              'The fishers are annoyed, but they do not fight the party over it, and they still invite them down. They know it is only a setback: once the party is gone, they will catch more.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Harpoon fishing',
      lines: [
        {
          do: [
            [
              'The crew gladly shows the party how the harpoons of their ',
              refs.vehicles.caves_of_steel_subship,
              ' work, and lets anyone who wants have a go.',
            ],
          ],
        },
        {
          speaker: refs.npcs.pell,
          say: [
            [
              'Watch this! Now you try: feet wide, eye on the fish, and let it fly. I’ll show you as many times as you like!',
            ],
          ],
        },
        {
          note: [
            ['Each player who wants to takes a turn, in three checks.'],
            [
              'First a Wisdom (',
              refs.rules.perception,
              ') check, DC 12, to recognise that the target is a sentient creature. On a success they may switch to something that is not.',
            ],
            [
              'Then a Strength (',
              refs.rules.athletics,
              ') check, DC 13, to hit it, and a Strength check, DC 12, to reel it in.',
            ],
            ['Everything caught goes into the hold. Sentient catch pleads for its life.'],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiMagnifyingGlass',
          when: [['Someone asks to see the other machine fired.']],
          response: [
            [
              'The crew finds the very idea of a demonstration preposterous. ',
              refs.pcs.auren,
              ' can study it all he likes, but he cannot work out how it functions.',
            ],
          ],
        },
      ],
    },
  ],
  outcomes: [
    {
      icon: 'gi/GiShipBow',
      when: [['They go down with the fleet.']],
      response: [['Run ', refs.scenes.welcomed_like_royalty, '.']],
    },
  ],
})
