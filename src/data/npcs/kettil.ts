import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Kettil',
  avatar: '/assets/npcs/kettil-portrait.webp',
  location: refs.locations.the_caves_of_steel_generator_room,
  species: 'Human, changed by the aboleth',
  notes: [
    [
      'The keeper of ',
      refs.locations.the_caves_of_steel_generator_room,
      '. He counts every barrel in and every barrel out, out loud, and keeps the lamps of the Caves burning.',
    ],
  ],
  motivations: [
    [
      'To keep everyone warm and lit. He thinks he has the best job in the Caves, and everyone he knows thinks the same of theirs.',
    ],
  ],
  background: [
    ['Play him proud and chatty. He pats the machine as he passes, and thanks it.'],
    [
      'He knows the barrels are not for people, because the master says so. It has never bothered him.',
    ],
  ],
  stats: refs.creatures.commoner,
})
