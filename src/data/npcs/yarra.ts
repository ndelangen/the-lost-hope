import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Yarra',
  avatar: '/assets/npcs/yarra-portrait.webp',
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
      'To see everyone warm and well dressed. She has woven one pattern all her life, the three eyes, and still thinks it is lovely. A second one would be a treat for her and ',
      refs.npcs.nessa,
      ' both.',
    ],
  ],
  background: [
    [
      'Play her warm and exact. She strokes the cloth of every guest’s clothes and calls the other weavers over to feel it.',
    ],
    [
      'She has never seen a flower, a bird or a tree. A guest who draws one makes her year, and the whole Caves will be wearing it.',
    ],
  ],
  stats: refs.creatures.commoner,
})
