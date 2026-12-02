import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: "Fairhaven Adventurers' Guildhall",
  illustration: '/assets/locations/fairhaven-guildhall-illustration.webp',
  icon: 'gi/GiMedievalBarracks',
  type: 'building',
  parent: refs.locations.fairhaven,
  at: [1330, 540],
  notes: [
    ['A hall of the ', refs.organizations.adventurers_guild, ' in ', refs.locations.fairhaven, '.'],
  ],
})
