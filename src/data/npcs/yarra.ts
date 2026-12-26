import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Yarra',
  location: refs.locations.the_weaving_room,
  species: 'Human, changed by the aboleth',
  notes: [
    [
      'The weaver and tailor who runs ',
      refs.locations.the_weaving_room,
      '. She is tall, stooped from the loom, and measures people by eye while they are still saying hello.',
    ],
  ],
  motivations: [
    [
      'To weave something that is not grey. She has one pattern, the three eyes, and has made it all her life. ',
      refs.npcs.nessa,
      ' keeps asking for another, and Yarra would love to give her one.',
    ],
  ],
  background: [
    ['Play her dry and exact. She pinches the cloth of every guest’s clothes and sighs.'],
    [
      'She has never seen a flower, a bird or a tree. A guest who draws one gives her a year of work, and the whole Caves will be wearing it.',
    ],
  ],
  stats: refs.creatures.commoner,
})
