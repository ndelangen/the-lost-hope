import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Grisk',
  avatar: '/assets/npcs/grisk-portrait.webp',
  location: refs.locations.scam_yard,
  species: 'Human',
  memberships: [{ organization: refs.organizations.scam, status: 'active', rank: 'Arbiter' }],
  notes: [
    [
      'An old woman who keeps the salvage claims of ',
      refs.locations.rustmoor,
      ' for ',
      refs.organizations.scam,
      '. Sharp, tired, and fair.',
    ],
  ],
  motivations: [['A dispute settled before it turns into a knife fight in her yard.']],
  stats: refs.creatures.commoner,
})
