import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Fajanet Guildhall Bathroom',
  illustration: '/assets/locations/fajanet-guildhall-bathroom-illustration.webp',
  icon: 'gi/GiShower',
  type: 'district',
  parent: refs.locations.fajanet_guildhall,
  at: [175, 680],
  notes: [['A bathroom inside the ', refs.locations.fajanet_guildhall, '.']],
})
