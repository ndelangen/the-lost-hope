import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Jorry',
  avatar: '/assets/npcs/jorry-portrait.webp',
  location: refs.locations.the_caves_of_steel_holding_area,
  species: 'Human, changed by the aboleth',
  notes: [
    [
      'The tender of the ',
      refs.locations.the_caves_of_steel_holding_area,
      '. A big, gentle man who feeds the captives, changes their water and hums to them.',
    ],
  ],
  motivations: [
    ['To make their stay as nice as it can be. He thinks of them as guests, like the party.'],
  ],
  background: [
    [
      'Play him sweet and completely at ease. He introduces the party to the captives and the captives to the party.',
    ],
    [
      'He has never wondered whether it is wrong. The master eats, as everyone eats. Afterwards he brings ',
      refs.npcs.carrow,
      ' the bones, so she can make something pretty.',
    ],
  ],
  stats: refs.creatures.commoner,
})
