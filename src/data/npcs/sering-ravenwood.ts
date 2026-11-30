import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Sering Ravenwood',
  avatar: '/assets/npcs/sering-ravenwood-portrait.webp',
  location: refs.locations.fairhaven,
  stats: refs.creatures.commoner,
})
