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
  secretMemberships: [
    { organization: refs.organizations.the_eyeless_hand, status: 'active', rank: 'Member' },
  ],
  motivations: [
    [
      'She was ousted from the royal military shipyard of the ',
      refs.organizations.tempest_family,
      ' and holds a grudge over it. She wants to build the important ships, and is stuck at a small commercial yard. ',
      refs.npcs.brend_tempest,
      ' keeps her there, on the grounds that someone still has to build the commercial ships, and he is not wrong.',
    ],
    [
      'She works for ',
      refs.organizations.the_eyeless_hand,
      ', and that is why she was trying to get members of the ',
      refs.organizations.tempest_family,
      ' killed. The two favors she asked of the party were meant for that.',
    ],
  ],
  stats: refs.creatures.commoner,
})
