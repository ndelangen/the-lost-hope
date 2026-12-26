import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Wort',
  avatar: '/assets/npcs/wort-portrait.webp',
  location: refs.locations.wort_s_brewhouse,
  species: 'Human, changed by the aboleth',
  notes: [
    [
      'The brewer of ',
      refs.locations.the_caves_of_steel,
      ', round and red-eyed from the steam. He makes every ',
      refs.items.bottle_of_seaweed_booze,
      ' there is, and asks everyone what they think of it.',
    ],
    [
      'He and ',
      refs.npcs.ubby,
      ' have been best friends for thirty years. Each keeps the nicest seaweed aside for the other.',
    ],
  ],
  motivations: [
    [
      'To pour for everyone. He thinks his drink is the best in the world, and as far as he knows it is.',
    ],
  ],
  background: [
    ['Play him beaming. He fills your cup again before it is empty, whatever your face says.'],
    [
      'The 0.0 version is for the little ones, and for anyone who works on the machines that day. Everyone toasts together.',
    ],
  ],
  stats: refs.creatures.commoner,
})
