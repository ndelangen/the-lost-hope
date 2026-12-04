import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Tempest Sailor',
  memberships: [
    { organization: refs.organizations.tempest_family, status: 'active', rank: 'Sailor' },
  ],
  notes: [
    [
      'A sailor of the ',
      refs.organizations.tempest_family,
      ' who knows how to steer and work a battle-cruiser. Loyal to ',
      refs.npcs.onana_tempest,
      ' and clear-headed: no Arcane Dust in them.',
    ],
  ],
  stats: refs.creatures.commoner,
})
