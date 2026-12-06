import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'The sky islands at war',
  illustrations: ['/assets/scenes/the-sky-islands-at-war.webp'],
  location: refs.locations.three_sky_kingdoms,
  alternateLocations: [
    refs.locations.nimbus_market,
    refs.locations.bessy_s_nimbus_stall,
    refs.locations.skynet_airship_shipyard,
    refs.locations.skynet_s_second_best_inn,
    refs.locations.skynet_sky_bridge_landing,
  ],
  npcs: [
    refs.npcs.tempest_soldier,
    refs.npcs.bessy,
    refs.npcs.stefanio,
    refs.npcs.esia,
    refs.npcs.hollin_slowbough,
    refs.npcs.corwin_hale,
    refs.npcs.onana_tempest,
    refs.npcs.crowy,
  ],
  setup: [
    [
      'The party gave ',
      refs.vehicles.ride_the_lightning,
      ' back and has seen ',
      refs.npcs.onana_tempest,
      ' (',
      refs.scenes.onana_sends_the_party_on,
      '), but they want to stay a while before they fly on. Play this only if they gave the ship back.',
    ],
    [
      'They may stay the night, or several nights: as long as they like. The whole nation is recovering and has switched to war, so there is little to do and the shops are very basic.',
    ],
    [
      'A sweep is going through every house on all three islands, and everyone is being checked. There were many traitors aboard the ten warships, and a cleansing is under way.',
    ],
    [
      'Those three are settled. Everything else here is a draft: the sweep’s details, the vignettes, the morning lines and the wording of every line. Say them in your own words.',
    ],
  ],
  beats: [
    {
      title: 'Islands at work',
      lines: [
        { do: [['Read this once, the first time they walk out:']] },
        {
          say: [
            [
              'The sky islands you knew a day ago are gone. The market stalls are packed up or turned into workbenches. Every door with a sign has a second, handwritten sign: CLOSED, or SHIPYARD ORDERS ONLY. Wagons of timber and shot rumble across the bridges. Nobody is shopping. Everybody is carrying something.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The sweep',
      lines: [
        { do: [['Read this the first time they see it:']] },
        {
          say: [
            [
              'Down the street a squad of Tempest soldiers knocks on every door in turn. A sergeant reads names off a list. At one house a man is led out with his hands tied, his wife shouting after him that he’s done nothing. Nobody else on the street looks up from their work.',
            ],
          ],
        },
        {
          do: [
            [
              'The party is checked once, on the first day. A sergeant of the ',
              refs.npcs.tempest_soldier,
              's stops them:',
            ],
          ],
        },
        {
          speaker: refs.npcs.tempest_soldier,
          say: [['Names. All of you. Where were you when the fleet turned?']],
        },
        {
          do: [
            [
              'She looks hard at ',
              refs.pcs.auren,
              ': “And what’s this one?” Somebody has to explain him.',
            ],
          ],
        },
        {
          note: [
            [
              'The sweep is mood. It is not aimed at the party, they are cleared, and there is no quest in it.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiShipWheel',
          when: [['They say they took back ', refs.vehicles.ride_the_lightning, '.']],
          response: [
            [
              '“You’re on here. ',
              refs.npcs.captain_garran,
              '’s word.” She makes a mark. “Sorry for the bother. Orders are everyone.”',
            ],
          ],
        },
        {
          icon: 'gi/GiPrisoner',
          when: [['They are cagey, or lie.']],
          response: [
            [
              '“Then you’ll come with me until someone vouches for you.” ',
              refs.npcs.captain_garran,
              ' or the people of ',
              refs.npcs.onana_tempest,
              ' clear them within the hour.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Moments of the sweep',
      lines: [
        {
          do: [
            ['Pick one or two, on any day:'],
            ['A baker shuts her door on them: “No strangers. Not this week.”'],
            ['A boy runs past shouting a name, and soldiers follow.'],
            ['At the docks a whole crew sits on the quay under guard, questioned one by one.'],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiMagnifyingGlass',
          when: [['They ask how the soldiers spot a traitor.']],
          response: [
            [
              '“The eyes. Silver in the eyes. And the ones who aren’t on the dust, we ask very carefully.”',
            ],
          ],
        },
      ],
    },
    {
      title: 'Shopping',
      lines: [
        {
          do: [
            [
              'Basics only, and in short supply. They can buy rations, water, rope, torches, lamp oil, plain clothes, simple weapons and ammunition, and basic repairs.',
            ],
            ['They cannot buy magic items, potions, custom work or ship parts.'],
            ['Prices are your call; higher than usual is believable.'],
          ],
        },
      ],
    },
    {
      title: 'Around the islands',
      lines: [
        { do: [['Wherever they go, pick what fits:']] },
        {
          do: [
            [
              refs.locations.nimbus_market,
              ' is half rubble, and people are clearing it by hand. A woman with a bucket of stones: “Help, or move. One of the two.” A day of helping earns thanks and a meal, nothing more.',
            ],
          ],
        },
        {
          speaker: refs.npcs.bessy,
          say: [
            [
              'Not today, friend. Today I’m making the same bracket two hundred times. Come find me when the world is boring again.',
            ],
          ],
        },
        {
          note: [
            [
              'She is forging cannon fittings. She will mend a strap or sharpen a blade, nothing custom.',
            ],
          ],
        },
        {
          do: [
            [
              refs.npcs.stefanio,
              '’s spirit cannon and stock are gone: “Requisitioned. ‘For the duration.’ They gave me a receipt.” He holds it up. “Very nice receipt.”',
            ],
          ],
        },
        {
          do: [
            [
              'At ',
              refs.locations.skynet_airship_shipyard,
              ', ',
              refs.npcs.esia,
              ' is overseeing three hulls. ',
              refs.npcs.hollin_slowbough,
              ' stands at the gate: he repeats a name back before he answers, as always, then: “No visitors… while the yard is… at war. Come back… in a season. Or two.”',
            ],
          ],
        },
        {
          do: [
            [
              'At ',
              refs.locations.skynet_s_second_best_inn,
              ', half the common room is wounded sailors on blankets. The innkeeper: “One room, all of you in it. Stew’s the same every night, I’m afraid. It’s what there is.” Or they sleep aboard ',
              refs.vehicles.little_purple,
              ', for free.',
            ],
          ],
        },
        {
          do: [
            [
              'At the ',
              refs.locations.skynet_sky_bridge_landing,
              ', ',
              refs.npcs.corwin_hale,
              ' refuses everyone who begs him to fly, as on the day of the beam (',
              refs.scenes.the_clogged_ferry_landing,
              ').',
            ],
          ],
        },
      ],
    },
    {
      title: 'Each new morning',
      lines: [
        {
          do: [
            [
              'Day 2: the first new keel is laid at the shipyard. They hear the cheer from across the bridge.',
            ],
            [
              'Day 3: ',
              refs.npcs.crowy,
              ' flies again, a short wobbly circle over the dock, very pleased with himself.',
            ],
            ['Day 4 and after: hammers, smoke and shot. Nothing changes for the party.'],
          ],
        },
        {
          note: [
            [
              'One gentle nudge a day: there is nothing to do; the letter of ',
              refs.npcs.onana_tempest,
              ' for ',
              refs.npcs.light_13th_marshal,
              ' is meant to be delivered by hand; ',
              refs.npcs.crowy,
              ': “I’ve counted the fish. There are no more fish. Can we go now?”',
            ],
            ['Do not punish staying. Make it boring.'],
          ],
        },
      ],
    },
    {
      title: 'Seeing Onana again',
      onlyIf: [['They want to see ', refs.npcs.onana_tempest, ' again.']],
      lines: [
        {
          do: [
            [
              'Their farewell already happened, and he is not at ',
              refs.locations.onana_tempest_s_estate,
              '. A clerk aboard ',
              refs.vehicles.master_of_puppets,
              ': “Master Onana is in council with the captains. I can put you down for… the day after tomorrow. Perhaps.”',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiConversation',
          when: [['They push for it.']],
          response: [
            ['One meeting, five minutes. Not unkindly:'],
            [
              '“You’re still here. Stay as long as you like, you’ve earned it. But there’s nothing here for you, and I can’t give you my time. Every day you spend here is a day you’re not doing what you’re good at.”',
            ],
          ],
          followUps: [
            {
              icon: 'gi/GiConversation',
              when: [['They bring up ', refs.pcs.jim, '.']],
              response: [['“He brought this war here. I don’t hold it against you. Not today.”']],
            },
            {
              icon: 'gi/GiCrossedSwords',
              when: [['They bring up ', refs.organizations.the_eyeless_hand, '.']],
              response: [
                ['“They’ll come back. When they do, we’ll be ready. That’s all I’m doing now.”'],
              ],
            },
            {
              icon: 'gi/GiShipWheel',
              when: [['They bring up ', refs.vehicles.ride_the_lightning, '.']],
              response: [
                [
                  '“She’ll fly again in a week. Somebody else will be at the wheel. Don’t take it personally.”',
                ],
              ],
            },
          ],
        },
      ],
    },
  ],
  outcomes: [
    {
      icon: 'gi/GiFeatheredWing',
      when: [['They leave, on any day.']],
      response: [
        [
          'Run ',
          refs.scenes.a_fleet_on_an_empty_sea,
          '. Leaving in the morning, they fly north all day, and dusk falls before the coast: they lose their bearings, as written there.',
        ],
        [
          'The smoke trail of the fortress is scattered by the next morning: after the first night it cannot be followed.',
        ],
        [
          'Draft: the full moon still falls on the night they reach ',
          refs.locations.rustmoor,
          ', however long they stayed.',
        ],
      ],
    },
  ],
})
