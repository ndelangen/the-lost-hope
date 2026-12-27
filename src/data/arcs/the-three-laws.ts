import { refs } from '#/data/generated/refs.ts'
import { create as createArc } from '#/definitions/arc.ts'

export default createArc({
  name: 'The Three Laws',
  icon: 'gi/GiImprisoned',
  direction: [
    [
      'A nation under the sea, bred as an army and bound by three laws. Can the party find what the laws of ',
      refs.npcs.the_11th_marshal,
      ' do not say?',
    ],
  ],
  notes: [
    [
      'The order of the laws is the puzzle, as in Asimov’s robot stories: a higher law beats a lower one.',
    ],
    [
      'Protect beats obey: the people refuse any order they believe would endanger the Marshal. Convince them that every war ends in the Marshal’s demise and they refuse every call to arms, forever. The army is neutralised, though nobody is freed. They must truly believe it.',
    ],
    [
      'Protect beats stay: if the people believe their staying puts the Marshal in danger, leaving is protecting it, and through inaction they would allow it harm. They must leave, and nothing calls them back. It frees only those who truly believe it, so people leave in waves. One possible argument: the Caves, full of Dust-burning ships and machines, are a beacon that leads the Marshal’s enemies to it.',
    ],
    [
      'Who is the Marshal? The laws never name the aboleth, only the Marshal, and 11th Marshal is a seat on ',
      refs.organizations.marshals_court,
      '. If the party convinces the people that the Marshal is someone else, they take their ships at once and flee, presumably to wherever the new Marshal is. After Asimov’s …That Thou Art Mindful of Him, where robots redefine who counts as human.',
    ],
    ['The rest is left to the party to find.'],
    [
      'Cutting it loose: the party could break the chains that hold ',
      refs.locations.the_caves_of_steel,
      ' to the seabed and let it float away. The people would use their ships to hold the floating Caves in place.',
    ],
    [
      'The dark way out: the party could try to destroy ',
      refs.locations.the_caves_of_steel,
      ' outright, collapsing it or making it leak and fill with water, and drown everyone inside.',
    ],
    [
      'The laws hold while the Marshal rests, and nobody watches the gaps. It would never know its people had been turned until it called them to war and nobody came.',
    ],
  ],
  plots: [
    {
      name: 'Forced down to the sea',
      hook: [['A silent storm of mist stands across the sky. Do they go over it, or under it?']],
      scene: refs.scenes.the_mist_storm,
    },
    {
      name: 'A fleet on an empty sea',
      hook: [
        [
          'Over open ocean, the party spots a fishing fleet of strange iron ships. Do they go down with it?',
        ],
      ],
      scene: refs.scenes.a_fleet_on_an_empty_sea,
    },
    {
      name: 'Would you wish to leave?',
      hook: [
        [
          'The people of ',
          refs.locations.the_caves_of_steel,
          ' fall silent when asked if they would wish to leave. Who works out why?',
        ],
      ],
      scene: refs.scenes.welcomed_like_royalty,
    },
    {
      name: 'Tell us your story',
      hook: [
        [
          'The people of ',
          refs.locations.the_caves_of_steel,
          ' pay in pearls for every true story. What will the characters tell them, and each other?',
        ],
      ],
      scene: refs.scenes.stories_on_the_stage,
    },
    {
      name: 'A game of Bubbles',
      hook: [
        [
          'A few fishers playing dice wave the party over to their table. Will they sit down and play?',
        ],
      ],
      scene: refs.scenes.a_game_of_bubbles,
    },
    {
      name: 'A drink from above',
      hook: [
        [
          'If ',
          refs.pcs.devan,
          ' shares his ',
          refs.items.flask_of_never_ending_booze,
          ', the people want it badly. Does he sell it, or do they try to take it?',
        ],
      ],
      scene: refs.scenes.a_taste_of_devan_s_flask,
    },
    {
      name: 'Everyone has a trade',
      hook: [
        [
          'Nobody in ',
          refs.locations.the_caves_of_steel,
          ' sells anything, but everyone has a trade. Who does the party go looking for, and what do they give in return?',
        ],
      ],
      scene: refs.scenes.the_working_folk_of_the_caves,
    },
    {
      name: 'Loopholes in the laws',
      hook: [['The laws are exact words. Can the party get someone out without breaking them?']],
      notes: [
        [
          'Emptying the Caves this way also weakens ',
          refs.npcs.the_11th_marshal,
          ' before ',
          refs.npcs.light_13th_marshal,
          ' puts down the pen.',
        ],
      ],
    },
    {
      name: 'The Marshal’s table',
      hook: [
        [
          'Besides their own food, the fleet hunts sentient sea creatures for ',
          refs.npcs.the_11th_marshal,
          ' and keeps them alive in the ',
          refs.locations.the_caves_of_steel_holding_area,
          '. Does the party see what is in the nets?',
        ],
      ],
    },
    {
      name: 'Never in person',
      hook: [
        [
          refs.npcs.the_11th_marshal,
          ' sends a mind-controlled minion everywhere except the Caves, where it comes itself at full moon. Who speaks for it when the party draws its attention elsewhere?',
        ],
      ],
      scene: refs.scenes.we_hope_you_ll_be_back,
    },
  ],
})
