import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Brodus',
  avatar: '/assets/npcs/brodus-portrait.webp',
  notes: [['A member of the gang led by the ', refs.npcs.skynet_gang_leader, '.']],
  stats: refs.creatures.tough,
})
