import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Old Brack',
  avatar: '/assets/npcs/old-brack-portrait.webp',
  location: refs.locations.the_abyss,
  species: 'Human, changed by the aboleth',
  notes: [
    [
      'Keeper of the pool in ',
      refs.locations.the_grand_hall,
      ' where ',
      refs.locations.the_abyss,
      ' opens. He waves the subships in, keeps the rim spotless, and shows the pool off to every visitor.',
    ],
  ],
  motivations: [
    [
      'To keep the pool tidy and everyone safe. He cheerfully warns guests not to lean over the edge, and never says why.',
    ],
  ],
  stats: refs.creatures.commoner,
})
