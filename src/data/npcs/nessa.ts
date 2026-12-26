import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Nessa',
  avatar: '/assets/npcs/nessa-portrait.webp',
  location: refs.locations.the_grand_hall,
  species: 'Human, changed by the aboleth',
  notes: [
    [
      'A young woman of ',
      refs.locations.the_caves_of_steel,
      '. ',
      refs.npcs.dobb,
      ' has asked her to marry him a hundred times, and she always says no.',
    ],
    ['By day she weaves for ', refs.npcs.yarra, ' in ', refs.locations.the_weaving_room, '.'],
  ],
  motivations: [
    [
      'New ideas, like everyone in the Caves. She says no to ',
      refs.npcs.dobb,
      ' because he does not have the imagination she wants.',
    ],
  ],
  stats: refs.creatures.commoner,
})
