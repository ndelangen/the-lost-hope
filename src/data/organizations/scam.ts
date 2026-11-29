import { refs } from '#/data/generated/refs.ts'
import { create as createOrganization } from '#/definitions/organization.ts'

export default createOrganization({
  name: 'SCAM',
  icon: 'gi/GiGavel',
  notes: [
    [
      'The Salvage Claims Arbitration & Mediation office of ',
      refs.locations.rustmoor,
      ': it settles who owns what on ',
      refs.locations.the_old_battlefield,
      '. Everyone in town calls it by its initials, and nobody running it sees the joke.',
    ],
    [
      'It is one old woman, ',
      refs.npcs.grisk,
      ', a yard full of disputed salvage, and a ledger. When she cannot tell who is lying, she hires outsiders.',
    ],
  ],
})
