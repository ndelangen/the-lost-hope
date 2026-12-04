import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Tempest Sailor',
  notes: [
    [
      'A sailor in the pay of the ',
      refs.organizations.tempest_family,
      ': not one of the family, but hired crew on its warships. Sailors do the ship’s chores and everything that is not fighting. They have some military training, but they specialized early on in handling a ship: manoeuvring, steering, and working the controls. Loyal to ',
      refs.npcs.onana_tempest,
      ' and clear-headed: no Arcane Dust in them.',
    ],
  ],
  stats: refs.creatures.commoner,
})
