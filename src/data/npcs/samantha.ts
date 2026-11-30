import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Samantha',
  avatar: '/assets/npcs/samantha-portrait.webp',
  location: refs.locations.the_nest,
  species: 'unknown',
  notes: [
    [
      'Proprietor of ',
      refs.locations.the_nest,
      ', trading in illegal and semi-illegal substances.',
    ],
  ],
  memberships: [
    {
      organization: refs.organizations.the_eyeless_hand,
      status: 'active',
      rank: 'Dealer',
    },
  ],
  stats: refs.creatures.spy,
})
