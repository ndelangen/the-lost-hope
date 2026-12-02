import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Brakka',
  avatar: '/assets/npcs/brakka-portrait.webp',
  location: refs.locations.rustmoor,
  species: 'Half-orc',
  notes: [
    [
      'A gruff salvage crew boss in ',
      refs.locations.rustmoor,
      '. Her crew are orcs, some of them thin and none of them very rugged, and they cut with hacksaws.',
    ],
  ],
  motivations: [['The engine crystal her crew found fair and square. She is telling the truth.']],
  stats: refs.creatures.tough,
})
