import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Ossa',
  avatar: '/assets/npcs/ossa-portrait.webp',
  location: refs.locations.the_quiet_rooms,
  species: 'Human, changed by the aboleth',
  notes: [
    [
      'The healer of ',
      refs.locations.the_quiet_rooms,
      '. Small, soft-spoken and very hard to shock. She treats burns from ',
      refs.locations.the_mending_floor,
      ' and holes made by people ',
      refs.npcs.pell,
      ' is teaching to use the harpoon.',
    ],
  ],
  motivations: [
    ['To send everyone home feeling better than they came in. Most people visit her for a chat.'],
  ],
  background: [
    [
      'Play her as everybody’s favourite aunt. She hands you something warm to hold and asks how you slept.',
    ],
    [
      'The few who tried Arcane Dust live in her back room. Neighbours drop in all day to sit with them, and nobody blames them for it.',
    ],
  ],
  stats: refs.creatures.commoner,
})
