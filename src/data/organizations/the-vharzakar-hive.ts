import { refs } from '#/data/generated/refs.ts'
import { create as createOrganization } from '#/definitions/organization.ts'

export default createOrganization({
  name: 'The Vharzakar Hive',
  icon: 'gi/GiAnts',
  notes: [['A hive of giant insects beneath the desert of ', refs.locations.vharzakar, '.']],
  background: [
    [
      'It breaks into the qanats of the water dwarves from below. The dwarves capture and breed its soldiers as war beasts: the secret weapon of ',
      refs.locations.vharzakar,
      ' in the cold war, and not fully under control.',
    ],
  ],
})
