import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'The mist-storm',
  location: refs.locations.little_purple_decks,
  alternateLocations: [refs.locations.the_marshal_s_waters],
  battleMaps: [refs.locations.little_purple_decks],
  setup: [
    [
      'Follows ',
      refs.scenes.crowy_catches_up,
      '. A storm of mist forces ',
      refs.vehicles.little_purple,
      ' down close to the sea, where ',
      refs.scenes.a_fleet_on_an_empty_sea,
      ' begins. It works whichever way they fly, north or south.',
    ],
    [
      'Settled: they choose to go over or under. Over it, the cold hurts them, whoever steers stands out in the open, and the control surfaces keep freezing, with more and more trouble until the ship sinks into the mist. There is a short fight inside. The numbers and the wording are a draft.',
    ],
  ],
  beats: [
    {
      title: 'A white wall',
      lines: [
        {
          say: [
            [
              'A white wall stands across the sky, from one horizon to the other. It turns slowly, and it makes no sound. You can see the top of it, far above you. Below it there is a thin strip of dark water.',
            ],
          ],
        },
        { do: [['Over it, or under it? Let them choose.']] },
      ],
      outcomes: [
        {
          icon: 'gi/GiShipBow',
          when: [['They are following ', refs.vehicles.the_flying_whale, '.']],
          response: [
            [
              'This is where they lose her. Ahead of them she sails into the white: first her bow, then the crowded decks, then her stern lights, and then there is nothing. The voices of the people aboard carry on a little longer, and stop.',
            ],
            [
              'Then the same choice: over or under. From above there is only white below them, and under it they cannot see far enough to find her.',
            ],
          ],
        },
        {
          icon: 'gi/GiFeatheredWing',
          when: [['They go over.']],
          response: [['Play the four steps of the cold below, then the fight.']],
        },
        {
          icon: 'gi/GiPathDistance',
          when: [['They go under.']],
          response: [
            [
              'It is warmer, but the mist hangs almost down to the waves and they fly half blind. Skip the cold and go straight to the fight: the serpents come out of the mist above them.',
            ],
          ],
        },
        {
          icon: 'gi/GiAirZigzag',
          when: [['They try to fly around it, or turn back.']],
          response: [
            ['It has no end that they can see, and it is closing in behind them. Over, or under?'],
          ],
        },
      ],
    },
    {
      title: 'The cold: breath freezes',
      onlyIf: [['They go over.']],
      lines: [
        {
          do: [
            [
              'Each step of the cold is one round of “what do you do?”. Everyone outside makes a Constitution save, for half damage on a success. The wheel is out in the open, so whoever steers is always outside.',
            ],
            ['First step: DC 10, 1d6 cold damage.'],
          ],
        },
        {
          say: [
            [
              'Your breath freezes in front of you. The wheel is so cold that bare hands stick to it.',
            ],
          ],
        },
        {
          note: [
            [
              'Let good ideas work. A fire at the wheel, ropes or taking turns each solve the step they are in, and then the next one comes. Remember how well they did: it decides how they come down.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The cold: the rudder locks',
      onlyIf: [['They go over.']],
      lines: [
        {
          say: [
            [
              'The wheel stops dead. Behind you the rudder is one white block, and the ship is slowly turning by itself.',
            ],
          ],
        },
        {
          do: [
            [
              'Someone has to break it loose, out on the hull. DC 12, 2d6 cold damage. It freezes over again soon after.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The cold: ice on everything',
      onlyIf: [['They go over.']],
      lines: [
        {
          say: [
            [
              'The deck is glass. The hatches are frozen shut. You can feel it under your feet: the ship is getting heavier.',
            ],
          ],
        },
        { do: [['DC 14, 2d6 cold damage.']] },
      ],
    },
    {
      title: 'The cold: the crystal dims',
      onlyIf: [['They go over.']],
      lines: [
        {
          say: [
            [
              'Under the helm the blue light flickers, and fades. Your stomach lifts. The white comes up to meet you.',
            ],
          ],
        },
        { do: [['DC 14, 3d6 cold damage. The ship sinks into the mist, whatever they do.']] },
        { note: [['The crystal recovers as soon as they are out of the cold.']] },
      ],
      outcomes: [
        {
          icon: 'gi/GiShipWheel',
          when: [['They mostly had good ideas.']],
          response: [['It is a controlled dive, and they see the serpents coming.']],
        },
        {
          icon: 'gi/GiFalling',
          when: [['They mostly struggled.']],
          response: [
            [
              'The ship drops. Everyone makes a DC 12 Dexterity save or falls prone, and the serpents surprise them.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Something in the mist',
      lines: [
        {
          say: [
            [
              'White on all sides. You cannot see from one end of the ship to the other. Then part of the mist moves against the wind. It is as thick as a mast, and it has eyes.',
            ],
          ],
        },
        {
          note: [
            [
              'Keep it to about three rounds. Then the ship drops out of the mist, and any ',
              refs.beasts.polar_serpent,
              ' left lets go and slides back up into the white.',
            ],
          ],
        },
      ],
      fight: {
        opponents: [{ creature: refs.beasts.polar_serpent, count: 2 }],
        tactics: [
          [
            'They have no ranged attacks. They fly out of the mist, bite, coil around someone warm and squeeze, and slip back into the white between turns. Beyond about 30 feet nobody can see them, which keeps the party from shooting them on the way in.',
          ],
          [
            'While one holds somebody it stays on deck, a clear target. Attacking it carries no penalty, but on a natural 1 the attack hits the friend it holds instead, for normal damage. Area spells catch both. For a scare, it can fly off with its victim at half speed, 20 feet a turn: kill it then and they fall.',
          ],
          ['They ignore ', refs.pcs.auren, ' until he hurts them: he is not warm.'],
          ['Fire does them double damage. A big fire on deck draws them to it.'],
        ],
      },
    },
    {
      title: 'Out of the mist',
      lines: [
        {
          say: [
            [
              'And then it is quiet. Grey water, no land, no sun to steer by. And below you, ships.',
            ],
          ],
        },
        { note: [['Nobody knows any more which way they were flying.']] },
      ],
      outcomes: [
        {
          icon: 'gi/GiMagnifyingGlass',
          when: [['They look for ', refs.vehicles.the_flying_whale, '.']],
          response: [
            [
              'She is gone: no lights, no voices, no wreckage. Nothing says which way she went, and they no longer know which way they are facing themselves.',
            ],
            [
              'The fishers have not seen her. The huge thing they saw going south the day before is the flying fortress, not her.',
            ],
          ],
        },
        {
          icon: 'gi/GiShipBow',
          when: [['They look down.']],
          response: [['Run ', refs.scenes.a_fleet_on_an_empty_sea, '.']],
        },
      ],
    },
  ],
})
