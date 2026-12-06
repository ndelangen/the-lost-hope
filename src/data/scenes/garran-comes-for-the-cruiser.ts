import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'Garran comes for the cruiser',
  illustrations: ['/assets/scenes/garran-comes-for-the-cruiser.webp'],
  location: refs.locations.ride_the_lightning_main_deck,
  battleMaps: [
    refs.locations.ride_the_lightning_main_deck,
    refs.locations.ride_the_lightning_gun_deck,
  ],
  npcs: [
    refs.npcs.captain_garran,
    refs.npcs.tempest_soldier,
    refs.npcs.tempest_sailor,
    refs.npcs.dust_lost_sailor,
  ],
  setup: [
    [
      'The party holds the helm of ',
      refs.vehicles.ride_the_lightning,
      ', and the guns are quiet. ',
      refs.vehicles.master_of_puppets,
      ' pulls alongside, and boarding planks swing out.',
    ],
  ],
  beats: [
    {
      title: 'Garran at the rail',
      lines: [
        { speaker: refs.npcs.captain_garran, say: [['Fine work. We’ll take her from here.']] },
        {
          do: [
            [
              'Letting him aboard means losing control of the ship. Will they let him, fight, or run?',
            ],
          ],
        },
        {
          note: [
            [
              'Whoever is at the wheel decides first. Give the players a moment to talk it over, but ',
              refs.npcs.captain_garran,
              ' does not wait long: his first soldiers step onto the planks while they argue.',
            ],
            [
              'Any ',
              refs.npcs.tempest_soldier,
              's the party freed from the Barracks are still aboard: see the Barracks in ',
              refs.scenes.taking_back_a_battle_cruiser,
              '.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiOpenGate',
          when: [['They let him board.']],
          response: [
            [
              'His soldiers take the helm and the guns, and the party loses control of the ship. ',
              refs.vehicles.ride_the_lightning,
              ' rejoins the line of ',
              refs.npcs.onana_tempest,
              ', and he keeps his promise. Play the handover in the beats below, then run ',
              refs.scenes.onana_sends_the_party_on,
              '.',
            ],
          ],
        },
        {
          icon: 'gi/GiCrossedSwords',
          when: [['They refuse and fight the boarders.']],
          response: [
            [
              '“Do not fight. You will lose. The outcome will be the same, just bloodier.” Use the combat notes.',
            ],
          ],
        },
        {
          icon: 'gi/GiRun',
          when: [['They run with the cruiser.']],
          response: [
            [
              'Run the three rounds of ',
              refs.scenes.running_from_the_battle_cruiser,
              ', with ',
              refs.vehicles.ride_the_lightning,
              ' as their vessel and ',
              refs.vehicles.master_of_puppets,
              ' casting the hooks. Now ',
              refs.vehicles.master_of_puppets,
              ' is the one firing at them.',
            ],
          ],
          followUps: [
            {
              icon: 'gi/GiAirZigzag',
              when: [['They break away.']],
              response: [
                [
                  'They have broken their promise to ',
                  refs.npcs.onana_tempest,
                  ' and stolen a warship of the ',
                  refs.organizations.tempest_family,
                  '. The whole fleet will remember it. Once they are clear, run ',
                  refs.scenes.a_fleet_on_an_empty_sea,
                  '.',
                ],
                [
                  'They leave ',
                  refs.vehicles.little_purple,
                  ' behind, and with her ',
                  refs.beasts.wolfie,
                  ' and ',
                  refs.npcs.crowy,
                  ', still aboard her where they stayed behind: ',
                  refs.beasts.wolfie,
                  ' asleep, and ',
                  refs.npcs.crowy,
                  ' passed out from exhaustion. The people of ',
                  refs.npcs.onana_tempest,
                  ' take good care of both, stolen ship or not. ',
                  refs.npcs.onana_tempest,
                  ' is surprisingly not immensely upset. He sends someone with ',
                  refs.vehicles.little_purple,
                  ' to ',
                  refs.locations.fajanet,
                  ', with ',
                  refs.beasts.wolfie,
                  ', ',
                  refs.npcs.crowy,
                  ' and a letter for ',
                  refs.npcs.light_13th_marshal,
                  '.',
                ],
                [
                  'They need to find their bearings: they spent some time aboard the ship, and it moved and turned a lot. They will likely not spot the smoke trail from ',
                  refs.events.n2_e203,
                  ', because they have to make a run from the forces of the ',
                  refs.organizations.tempest_family,
                  '.',
                ],
                [
                  'The smoke tracks ',
                  refs.npcs.the_fiddler,
                  ', and he is no longer aboard the fortress. The trail does not lead there any more.',
                ],
              ],
            },
            {
              icon: 'gi/GiRopeCoil',
              when: [['A line still holds.']],
              response: [
                [
                  refs.npcs.captain_garran,
                  ' boards anyway. Run the outcome where they fight, or let them give up now with no grudge held.',
                ],
              ],
            },
          ],
        },
      ],
    },
    {
      title: 'Handing over the wheel',
      onlyIf: [['They let him board.']],
      lines: [
        {
          note: [
            [
              'The handover goes in short stages, and any of them can be skipped. The wording of the lines is a draft: say them in your own words.',
            ],
          ],
        },
        {
          do: [
            [
              refs.npcs.captain_garran,
              ' comes up to the bridge, looks over the wreckage and puts a hand on the wheel next to whoever holds it.',
            ],
          ],
        },
        {
          speaker: refs.npcs.captain_garran,
          say: [['I’ve seen worse.'], ['I’ll take her from here. You’ve done the hard part.']],
        },
        {
          do: [
            [
              'When they let go, any freed ',
              refs.npcs.tempest_soldier,
              's salute the party, the ',
              refs.npcs.tempest_sailor,
              's cheer, and one shouts down the hatch: “She’s home!”',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiHourglass',
          when: [['They hesitate.']],
          response: [
            ['“I’m not asking twice, but I’m also not in a hurry. Take your time letting go.”'],
          ],
        },
      ],
    },
    {
      title: 'The prisoners and the lost',
      onlyIf: [['They let him board.']],
      lines: [
        {
          do: [
            [
              'His soldiers lead every ',
              refs.npcs.dust_lost_sailor,
              ' away, gently, like sleepwalkers.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiConversation',
          when: [['They ask what happens to them.']],
          response: [
            [
              '“Healers first. Then we find out who they were. Some of them were ours.” Quieter: “I don’t know if any of them come back from that.”',
            ],
          ],
        },
        {
          icon: 'gi/GiShakingHands',
          when: [[refs.npcs.durgan_ashfang, ' is still aboard.']],
          response: [
            ['“Orc. Hand soldier.” He looks at ', refs.pcs.devan, ': “Yours?”'],
            [
              refs.npcs.captain_garran,
              ' goes with whatever ',
              refs.pcs.devan,
              ' says. Vouched for, ',
              refs.npcs.durgan_ashfang,
              ' walks free and may take a pod home later. If not, he is held with the others. Letting ',
              refs.pcs.devan,
              ' decide is a draft.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Crossing over',
      onlyIf: [['They let him board.']],
      lines: [
        {
          say: [
            [
              'You walk the boarding plank from ',
              refs.vehicles.ride_the_lightning,
              ' to ',
              refs.vehicles.master_of_puppets,
              '. Below you, between the two hulls, there is nothing but sky, and very far down, sea. Around you the fleet is a mess: one cruiser burns from stern to mast, another drifts with no crew at the guns. Over ',
              refs.locations.nimbus,
              ', smoke is still rising.',
            ],
          ],
        },
        {
          speaker: refs.npcs.tempest_soldier,
          say: [['Was that you? On the Lightning?'], ['Thanks.']],
        },
        {
          note: [['A soldier asks as they pass, and nods before the thanks.']],
        },
      ],
    },
    {
      title: 'The wait',
      onlyIf: [['They let him board.']],
      lines: [
        {
          do: [
            [
              'They are shown into a small wardroom aboard ',
              refs.vehicles.master_of_puppets,
              ', with water and bread.',
            ],
          ],
        },
        {
          say: [
            [
              'Through the porthole you watch launches go back and forth. Every so often someone runs past the door shouting numbers: ships, men, crystals.',
            ],
          ],
        },
        {
          note: [
            [
              'A pause for the players to talk, two or three minutes: ',
              refs.npcs.silas_wren,
              '’s boast about ',
              refs.locations.fairhaven,
              ', ',
              refs.npcs.sergeant_collins,
              ', ',
              refs.npcs.durgan_ashfang,
              '. ',
              refs.pcs.swift_starblade,
              ' may sulk about the ship.',
            ],
          ],
        },
        {
          say: [['A knock. “Master Onana will see you now. He has a few minutes.”']],
        },
        {
          do: [['Run ', refs.scenes.onana_sends_the_party_on, '.']],
        },
      ],
    },
  ],
  opponents: [
    { creature: refs.npcs.captain_garran, count: 1 },
    { creature: refs.npcs.tempest_soldier, count: 6 },
  ],
  combat: {
    tactics: [
      [
        'The soldiers fight as in ',
        refs.scenes.boarded_by_the_battle_cruiser,
        ': to subdue, not to kill. ',
        refs.npcs.captain_garran,
        ' goes straight for the helm.',
      ],
    ],
    morale: [['They accept a surrender at any moment and hold no grudge about it.']],
    reinforcements: [
      [
        'The same endless tide as in ',
        refs.scenes.boarded_by_the_battle_cruiser,
        ': two more soldiers cross every round.',
      ],
    ],
    exits: [
      [
        'The wheel: a ship under way is harder to board. Or ',
        refs.vehicles.little_purple,
        ', if it is still alongside.',
      ],
    ],
  },
})
