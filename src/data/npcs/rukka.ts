import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Rukka',
  location: refs.locations.the_mending_floor,
  species: 'Human, changed by the aboleth',
  notes: [
    [
      'The chief mender of ',
      refs.locations.the_mending_floor,
      '. A broad woman with burn-scarred webbing between her fingers and a hammer she calls the new one. It was her grandmother’s.',
    ],
    [
      'She built the still in ',
      refs.locations.wort_s_brewhouse,
      ', and keeps the generator running with her oldest friend, ',
      refs.npcs.kettil,
      '.',
    ],
  ],
  motivations: [
    [
      'To see how something from outside is put together. Everything she has ever repaired was made in the Caves, and she knows all of it by heart.',
    ],
  ],
  background: [
    [
      'Play her blunt and busy. She takes things out of people’s hands to look at them, and talks to the object instead of its owner.',
    ],
    [
      'She has mended the same steel all her life and knows it is getting thinner. She says so only if someone who works with metal asks her straight.',
    ],
  ],
  stats: refs.creatures.tough,
})
