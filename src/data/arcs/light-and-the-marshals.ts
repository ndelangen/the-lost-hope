import { refs } from '#/data/generated/refs.ts'
import { create as createArc } from '#/definitions/arc.ts'

export default createArc({
  name: 'Light and the marshals',
  icon: 'gi/GiHeraldicSun',
  direction: [
    [
      'What is ',
      refs.npcs.light_13th_marshal,
      ' using the party for, and who are the other marshals?',
    ],
    [
      'Pillar: what is written down is not lost, so one sleepless clerk decides who stays a person, and whoever he keeps partly belongs to him.',
    ],
    [
      'Pillar: twelve marshals each hold a piece of the world and burn Dust to stop the others winning, so nobody is allowed to win and nothing has needed inventing since the Second Great War. The exception is ',
      refs.npcs.the_1st_marshal,
      ', which takes no Dust and stays out of it. The six dwarf marshals and their cold war are the main stage (see ',
      refs.organizations.marshals_court,
      ').',
    ],
  ],
  notes: [
    [
      'The hidden truth behind this arc lives on ',
      refs.npcs.light_13th_marshal,
      ': what he wants, what he is, and why he calls himself a necessary evil.',
    ],
    [
      refs.npcs.the_1st_marshal,
      ' is a place of tension in the arc: the most powerful marshal, neutral, doubtful of Light’s plan but not against it. Her stance lives on her record.',
    ],
  ],
  quests: [refs.quests.who_is_light],
  plots: [
    {
      name: 'Recruited by the guild',
      status: 'closed',
      npcs: [refs.npcs.light_13th_marshal],
      events: [refs.events.n2_e002, refs.events.n2_e010, refs.events.n2_e011, refs.events.n2_e021],
    },
    {
      name: 'Light’s trapdoor',
      status: 'closed',
      npcs: [refs.npcs.light_13th_marshal],
      events: [refs.events.n2_e026, refs.events.n2_e027, refs.events.n2_e028],
    },
    {
      name: 'Light sends Cassian',
      status: 'closed',
      npcs: [refs.npcs.light_13th_marshal],
      events: [refs.events.n2_e077],
    },
    {
      name: 'Worshippers of the 12th Marshal',
      status: 'closed',
      npcs: [refs.npcs.the_12th_marshal],
      events: [refs.events.n2_e079],
    },
    {
      name: 'Light’s bidding',
      hook: [
        [
          '',
          refs.pcs.cassian_veyl,
          ' still answers to ',
          refs.npcs.light_13th_marshal,
          '. What does Light ask of him next?',
        ],
      ],
      npcs: [refs.npcs.light_13th_marshal],
      events: [refs.events.n2_e217],
      notes: [
        [
          'The farewell from ',
          refs.pcs.jim,
          ' warns the party not to trust ',
          refs.npcs.light_13th_marshal,
          '. It supplies no proof of the hidden plans in the DM background.',
        ],
      ],
    },
    {
      name: 'Why is nobody asking?',
      hook: [
        [
          refs.npcs.hex,
          ' cannot watch the party go on simple adventures any longer. Do they hear the question inside the taunt?',
        ],
      ],
      scene: refs.scenes.hex_is_waiting,
    },
    {
      name: 'Light’s test',
      hook: [
        [
          refs.npcs.light_13th_marshal,
          ' explains nothing until he is asked, and gives them about ten questions a day. What does the party ask him, and what do they do with the answers?',
        ],
      ],
      scene: refs.scenes.questions_for_light,
    },
    {
      name: 'A war for the 11th',
      hook: [
        [
          refs.npcs.the_11th_marshal,
          ' would come out of the end of the writing stronger than anyone. Does ',
          refs.npcs.light_13th_marshal,
          ' start a war between it and another marshal first?',
        ],
      ],
      notes: [
        ['One option for Light, not settled.'],
        [
          'Another way: the party finds a way for the people of ',
          refs.locations.the_caves_of_steel,
          ' to leave without breaking the three laws. Every one who leaves is a soldier the Marshal loses.',
        ],
      ],
    },
  ],
})
