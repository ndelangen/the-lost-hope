import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Tarrow',
  avatar: '/assets/npcs/tarrow-portrait.webp',
  location: refs.locations.the_abyss,
  species: 'Human, changed by the aboleth',
  notes: [
    [
      'A chain-walker: she swims outside ',
      refs.locations.the_caves_of_steel,
      ' with a rope round her waist, checks the five great chains and scrapes them clean. She is the daughter of ',
      refs.npcs.old_brack,
      '.',
    ],
  ],
  motivations: [
    [
      'To show somebody the outside. Hardly anyone asks, and it is the most beautiful thing she knows.',
    ],
  ],
  background: [
    [
      'Play her easy and fearless, and always dripping. She stands on the very edge of the pool, and her father pretends not to look.',
    ],
    [
      'She knows the chains better than anyone, which link is worn and how long it would take to cut one.',
    ],
  ],
  stats: refs.creatures.tough,
})
