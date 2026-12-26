import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Ubby',
  location: refs.locations.the_mold_farms,
  species: 'Human, changed by the aboleth',
  notes: [
    [
      'The head grower of ',
      refs.locations.the_mold_farms,
      ', thin as a rake with orange fingertips. He names his trays and introduces them to guests.',
    ],
  ],
  motivations: [
    [
      'To hear that his mold tastes good, and to get ',
      refs.npcs.dobb,
      ' married so the boy will pay attention to his trays.',
    ],
  ],
  background: [
    ['Play him as a proud father, of the mold. He speaks softly near the young trays.'],
    [
      'He gives ',
      refs.npcs.dobb,
      ' advice on winning ',
      refs.npcs.nessa,
      '. All of it is about mold.',
    ],
  ],
  stats: refs.creatures.commoner,
})
