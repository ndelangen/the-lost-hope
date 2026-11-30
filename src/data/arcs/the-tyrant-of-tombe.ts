import { refs } from '#/data/generated/refs.ts'
import { create as createArc } from '#/definitions/arc.ts'

export default createArc({
  name: 'The Tyrant of Tombe',
  icon: 'gi/GiDragonHead',
  direction: [
    [
      'A paradise island that feeds its people to the dragon that protects it, and has forgotten it could ask for anything else. Does the party kill ',
      refs.npcs.the_1st_marshal,
      ', or remind ',
      refs.organizations.the_crown_of_tombe,
      ' that the pact can be renegotiated?',
    ],
  ],
  notes: [
    [
      'Tombe is the world’s bargain in miniature. ',
      refs.npcs.light_13th_marshal,
      ' makes the harm of Arcane Dust sustainable so the world never has to stop; Tombe made its tyrant sustainable. It is also the one place that kept inventing, and all of it serves the dragon.',
    ],
    [
      'Killing the Tyrant breaks the cycle, but it also ends the only protection Tombe has, against invaders, the other marshals and itself. Breaking or renegotiating the oath is the other way out.',
    ],
    [
      'A dual tragedy. Her oath as protector forced her into the role of tyrant, and the people are trapped with her. The takeaway: on a world of limited resources, the cost of progress is death. The DM’s touchstone is the God Emperor of Dune.',
    ],
    [
      'Tombe is ',
      refs.npcs.light_13th_marshal,
      '’s future, 4,000 years ahead: a world freed from the Dust that invents again, and pays for it in lives. It is a real wrinkle in his plan, and one he has no answer for. The question for the players: is this the future they want?',
    ],
  ],
  plots: [
    {
      name: 'The way in',
      hook: [
        [
          'Anything that sails or flies at ',
          refs.locations.tombe,
          ' is destroyed before it lands. ',
          refs.items.the_twin_caskets,
          ' carry only objects. How does a living party cross?',
        ],
      ],
      notes: [
        [
          'A puzzle for the players. ',
          refs.npcs.bob_the_merchant,
          ' could help. The end of the caskets in ',
          refs.locations.sylvaranth,
          ' is the likeliest place to start, and ',
          refs.organizations.les_echappes,
          ' guard the other.',
        ],
        [
          'Once across, the party has to pass as human and find a way to translate. A possible start, not settled: ',
          refs.npcs.light_13th_marshal,
          ' sends them there.',
        ],
      ],
    },
    {
      name: 'The forgotten pact',
      hook: [
        [
          'The old texts of the pact are still in the records of ',
          refs.organizations.the_crown_of_tombe,
          '. Will anyone on Tombe read them, when it is so much easier to blame the Tyrant?',
        ],
      ],
      npcs: [refs.npcs.the_1st_marshal],
    },
    {
      name: 'Kill the Tyrant?',
      hook: [
        [
          'Tombe hates its Tyrant and would cheer whoever slays it. What happens to the island the day after?',
        ],
      ],
      npcs: [refs.npcs.the_1st_marshal],
    },
  ],
})
