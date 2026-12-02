import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Vesk',
  avatar: '/assets/npcs/vesk-portrait.webp',
  location: refs.locations.rustmoor,
  species: 'Tiefling',
  notes: [
    [
      'A smooth, neat, friendly salvage crew boss in ',
      refs.locations.rustmoor,
      '. His crew are tieflings like him, and they work with crowbars.',
    ],
  ],
  motivations: [
    [
      'The engine crystal, which he stole from Brakka’s crew. He is the one lying, and he will try a bribe before he admits it.',
    ],
  ],
  stats: refs.creatures.spy,
})
