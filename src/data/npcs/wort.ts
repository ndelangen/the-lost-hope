import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Wort',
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
      ' have argued for thirty years over who gets the best of the seaweed. They eat side by side every night.',
    ],
  ],
  motivations: [['To make one drink that somebody asks for a second cup of.']],
  background: [
    ['Play him hopeful. He watches your face while you swallow.'],
    [
      'The 0.0 version was a batch that went wrong. Everyone was too kind to tell him, so he kept making it.',
    ],
  ],
  stats: refs.creatures.commoner,
})
