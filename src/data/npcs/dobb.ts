import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Dobb',
  avatar: '/assets/npcs/dobb-portrait.webp',
  location: refs.locations.the_grand_hall,
  species: 'Human, changed by the aboleth',
  notes: [
    [
      'A young man of ',
      refs.locations.the_caves_of_steel,
      ' who has asked ',
      refs.npcs.nessa,
      ' to marry him a hundred times. She always says no.',
    ],
    ['By day he waters the trays for ', refs.npcs.ubby, ' in ', refs.locations.the_mold_farms, '.'],
  ],
  motivations: [
    [
      'To win ',
      refs.npcs.nessa,
      '. He would do anything for her, but he does not have the imagination she wants: he tells the same few stories the same way every time.',
    ],
  ],
  background: [
    [
      'If the party tells him a few small stories and tells him to mix things up a bit, he has something new to offer her, and she says yes.',
    ],
  ],
  stats: refs.creatures.commoner,
})
