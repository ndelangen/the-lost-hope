import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'Taking back a battle-cruiser',
  illustrations: ['/assets/scenes/taking-back-a-battle-cruiser.webp'],
  location: refs.locations.ride_the_lightning_main_deck,
  battleMaps: [
    refs.locations.ride_the_lightning_main_deck,
    refs.locations.ride_the_lightning_gun_deck,
  ],
  npcs: [
    refs.npcs.hand_breaker,
    refs.npcs.dust_lost_sailor,
    refs.npcs.cloaked_snatcher,
    refs.npcs.tempest_soldier,
    refs.npcs.onana_tempest,
    refs.npcs.captain_garran,
  ],
  setup: [
    [
      'Above the islands the fleet is turning on itself: cruisers in the colours of the ',
      refs.organizations.tempest_family,
      ' fire on each other. ',
      refs.npcs.onana_tempest,
      ' points out the nearest one shooting at its own side: ',
      refs.vehicles.ride_the_lightning,
      '.',
    ],
    [
      'The party comes aboard at the bow (',
      refs.scenes.boarding_ride_the_lightning,
      '). Whoever holds the helm holds the ship, and ',
      refs.npcs.onana_tempest,
      ' wants it back.',
    ],
    [
      'Whenever a ',
      refs.npcs.dust_lost_sailor,
      ' comes into view, describe the look: Silver glitter sits in their glassy eyes, and those eyes never really look at another person. They are emotionally and intellectually absent, almost like zombies, but they are not dead. Make it stick: the party will see the same look again in ',
      refs.locations.rustmoor,
      '.',
    ],
  ],
  beats: [
    {
      title: 'Before they land',
      lines: [
        {
          do: [
            [
              'The fight goes in steps, room by room. Every room is closed by default. You can have a door open at any time, by chance or because someone opens it on purpose.',
            ],
            [
              'Run it as one encounter in the tracker, played as a string of short fights. The players keep the initiative they rolled for boarding for the whole ship. Between rooms, drop out of turns and let them move and talk freely.',
            ],
            [
              'The encounter lists every room. When a door opens, bring that room in there, and its enemies join the roster. They roll initiative then, once for each group (the ',
              refs.npcs.cloaked_snatcher,
              's, and one for each other kind), so you only track a few turns.',
            ],
            ['The bridge is its own scene and its own fight: ', refs.scenes.the_helm, '.'],
          ],
        },
        {
          note: [
            ['It starts easy and tightens room by room.'],
            [
              'The enemies aboard are softer than a ',
              refs.npcs.tempest_soldier,
              ': they are drugged up, and less emotionally invested.',
            ],
            [
              'The curve is deliberate. The bow is the easy slaughter: let the players enjoy it, and describe every kill big. After that every room hits hard: the ',
              refs.npcs.hand_breaker,
              's are there to drop ',
              refs.pcs.devan,
              ' at least once before the bridge, so that he and the party arrive there worn down.',
            ],
            ['This is meant to be a High-difficulty fight, close to deadly.'],
            [
              'The doors are the dial you can turn in the middle of the fight. Shut, each fight stays in its own room. Open one, and the next room joins in.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The cannons',
      lines: [
        {
          do: [
            [
              'The loyal cruisers keep firing at ',
              refs.vehicles.ride_the_lightning,
              ' while the party fights aboard it. That is colour, not a rule: now and then, describe a cannonball slamming into the hull, the deck shuddering underfoot, smoke drifting through a hatch. Nobody is hurt by it and nothing is tracked.',
            ],
          ],
        },
        {
          note: [
            [
              'Escape pods: the deck plan of ',
              refs.vehicles.ride_the_lightning,
              ' shows which rooms have them. Climbing in and launching costs an action, and that character is out of the fight.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The bow',
      lines: [
        {
          do: [
            ['Played in ', refs.events.n2_e222, '.'],
            [
              'If the party investigates the front compartments, they can find the passage to the lower deck.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The batteries',
      fight: {
        opponents: [
          {
            creature: refs.npcs.hand_breaker,
            count: 2,
            plan: [
              [
                'Both go for ',
                refs.pcs.devan,
                ': one bashes him ',
                refs.rules.prone,
                ', the other hits him with ',
                refs.rules.advantage,
                '. Knock him out, don’t kill him. They never run.',
              ],
            ],
          },
          {
            creature: refs.npcs.cloaked_snatcher,
            count: 2,
            plan: [
              [
                'Keep ',
                refs.pcs.swift_starblade,
                ' and ',
                refs.pcs.cassian_veyl,
                ' busy, and drag one of them through a door if they can. Once the Breakers are down, they run for the escape pod.',
              ],
            ],
          },
        ],
      },
      lines: [
        {
          do: [
            [
              'The batteries, whichever side the party opens first. The ',
              refs.npcs.hand_breaker,
              's were waiting for them after the bow: this is where the ship stops being easy.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The lower deck',
      fight: {
        opponents: [
          {
            creature: refs.npcs.cloaked_snatcher,
            count: 4,
            plan: [
              [
                'Keep working the guns. One group at a time turns on the party, and only if the party attacks. If the players walk through without engaging anyone, let them. They run for the escape pod as soon as it goes badly.',
              ],
            ],
          },
        ],
      },
      onlyIf: [
        ['They find the passage and go below instead of fighting their way along the top level.'],
      ],
      lines: [
        {
          do: [
            [
              'Down on ',
              refs.locations.ride_the_lightning_gun_deck,
              ' there are about sixty ',
              refs.npcs.cloaked_snatcher,
              's. They are busy reloading and firing the cannons, and that keeps them distracted.',
            ],
            ['Its map is with the battlemaps of this scene: put it on the player screen.'],
            [
              'If the party engages them, they attack one group at a time. Bring a group into the encounter each time one turns on the party.',
            ],
            [
              'This can be the easy way: by the lower deck the party skips the top level and goes straight to the bridge section.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The Barracks',
      onlyIf: [['They return to the barracks.']],
      lines: [
        {
          do: [
            [
              'The guards were dealt with in ',
              refs.events.n2_e223,
              '. Four ',
              refs.npcs.tempest_soldier,
              's lie tied up among the bunks. They are ',
              refs.rules.unconscious,
              ' and wear the uniform of the ',
              refs.organizations.tempest_family,
              ', so the party can work out that they are likely allies.',
            ],
            [
              'Whoever investigates sees them breathing. Spoken to, they stir and say they are too exhausted to fight. That is the lure: it tempts the party to spend potions or other resources on them.',
            ],
            [
              'Cutting one soldier loose takes an action. Any healing gets one back on their feet with that many hit points. Roll initiative once for all the soldiers who are up if they enter a fight.',
            ],
          ],
        },
        {
          note: [
            ['What a woken soldier gives back:'],
            [
              'In the fight: they fight alongside the party, soak hits meant for them, and draw spells such as Hold Person away from them. Bring the ones they wake into the encounter.',
            ],
            [
              'What they know: the way to the bridge, ',
              refs.npcs.sergeant_collins,
              '’s habits, and that ',
              refs.npcs.silas_wren,
              ' has been giving orders on the bridge beside ',
              refs.npcs.ilsa_corrow,
              '. They believe he is really there.',
            ],
            [refs.npcs.captain_garran, ' hears who saved his crew.'],
          ],
        },
        {
          note: [
            [
              'Freed soldiers are still aboard when the fight is over, and they serve ',
              refs.npcs.onana_tempest,
              '. That makes keeping the ship for themselves a lot less easy for the party (',
              refs.scenes.garran_comes_for_the_cruiser,
              '). Do not solve that for them: present the problem, and let the players work out how to handle it.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The crystal room',
      onlyIf: [['They go in to the crystal itself.']],
      lines: [
        {
          do: [
            [
              'The crystal sits in a room of its own at the centre of the ship. It is cramped, there are no enemies in it, and the cannonballs never reach it.',
            ],
          ],
        },
        { say: [['The moment you step in, you feel strange.']] },
        {
          do: [
            [
              'There is not much room: they have to squeeze around the crystal one by one. Each of them rolls ',
              refs.rules.athletics,
              ', and the roll sets how long the crossing takes them: the lower, the longer.',
            ],
            [
              'Then describe each crossing as the others see it from where they stand. The closer someone gets to the crystal, the faster they move, so the one who struggled longest was round it in a blink.',
            ],
            [
              'While they are in here, the constant boom of the cannons outside slows down, then stops. Let that be noticeable.',
            ],
          ],
        },
        {
          note: [
            [
              'What is going on is in the background of ',
              refs.vehicles.ride_the_lightning,
              '. Do not explain it. The clues are not obvious on purpose: the players have to investigate, and work out the rest for themselves.',
            ],
          ],
        },
        {
          note: [
            [
              'Sabotaging the crystal: an action and a DC 15 ',
              refs.rules.arcana,
              ' check, or 20 damage to the crystal (AC 13).',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiNightSleep',
          when: [['They work it out and take a ', refs.rules.long_rest, ' in the room.']],
          response: [
            [
              'They get the full rest, and outside it is as if no time has passed at all. When they come out, the cannons boom at full pace again.',
            ],
          ],
        },
      ],
    },
    {
      title: 'On to the bridge',
      lines: [
        {
          do: [
            [
              'When the party comes out of the crystal room, or reaches the door to the Control room, run ',
              refs.scenes.collins_s_challenge,
              '. The fight at the helm is ',
              refs.scenes.the_helm,
              '.',
            ],
          ],
        },
      ],
    },
  ],
  outcomes: [
    {
      icon: 'gi/GiHealthPotion',
      when: [['The fight goes badly, or a player signals for supplies.']],
      response: [
        [
          'Supplies in the middle of the fight: ',
          refs.npcs.captain_garran,
          ' can fire a boarding torpedo packed with supplies into whatever part of the ship the party holds. It opens like the others, with Potions of Healing inside. This is your call, not something they can count on: watch how they are doing, and send it when the fight is going badly and they would rather go on than bail out through the escape pods. A player can also think to signal for it.',
        ],
      ],
    },
    {
      icon: 'gi/GiFalling',
      when: [['The crystal fails, by their hand or hers.']],
      response: [
        [
          'The ship loses its lift and starts to fall. Everyone aboard has three rounds to reach an escape pod or ',
          refs.vehicles.little_purple,
          '. ',
          refs.vehicles.ride_the_lightning,
          ' is lost, but ',
          refs.organizations.the_eyeless_hand,
          ' loses it too.',
        ],
      ],
    },
    {
      icon: 'gi/GiParachute',
      when: [['They bail out in the escape pods.']],
      response: [
        [
          'The pods drift down to the sea, and ',
          refs.vehicles.master_of_puppets,
          ' collects them. The cruiser keeps fighting until it breaks up.',
        ],
      ],
    },
    {
      icon: 'gi/GiShipWreck',
      when: [['They all go down.']],
      response: [
        [
          'The ',
          refs.npcs.cloaked_snatcher,
          's knock them out rather than kill them, and they wake tied up in the Stern hold. ',
          refs.npcs.captain_garran,
          '’s boarders find them there, and the cruiser keeps firing on the ships of the ',
          refs.organizations.tempest_family,
          ' until he takes it.',
        ],
      ],
    },
  ],
  combat: {
    morale: [
      [
        'The Hand does not surrender, and the ',
        refs.npcs.hand_breaker,
        's never run. The ',
        refs.npcs.cloaked_snatcher,
        's are the exception: once they are the only enemies left in a room that has escape pods, they Disengage and run for one. When one of them reaches it, the pod pulls them all in and ejects, and every PC in that room hears in their mind “Do you wish to eject?”. Whoever answers yes is pulled in too.',
      ],
    ],
    terrain: [
      [
        'Closed rooms under a roof: there is a deck above, with nothing on it. The ship tilts whenever it is hit.',
      ],
    ],
    exits: [
      [
        refs.vehicles.little_purple,
        ' alongside, the escape pods in the sectors of ',
        refs.vehicles.ride_the_lightning,
        ' that have them, or bringing the ship down by its crystal.',
      ],
    ],
  },
  aboard: refs.vehicles.ride_the_lightning,
})
