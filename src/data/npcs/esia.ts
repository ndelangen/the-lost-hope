import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Esia',
  avatar: '/assets/npcs/esia-portrait.webp',
  previousPortraits: [
    { url: '/assets/npcs/esia.webp', description: 'Previous character portrait' },
  ],
  notes: [
    [
      'A red-haired shipwright with leaves in her hair who oversees work at the ',
      refs.locations.skynet_airship_shipyard,
      '. Her name is transcribed inconsistently.',
    ],
  ],
  motivations: [
    [
      'She wants to build the important ships: to work in the ',
      refs.organizations.tempest_family,
      '’s war shipyard, or at least build some of their war ships. She is stuck at a small commercial yard. ',
      refs.npcs.brend_tempest,
      ' blocks her, on the grounds that someone still has to build the commercial ships, and he is not wrong.',
    ],
  ],
  stats: refs.creatures.commoner,
})
