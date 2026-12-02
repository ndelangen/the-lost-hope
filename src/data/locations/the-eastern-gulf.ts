import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Eastern Gulf',
  illustration: '/assets/locations/the-eastern-gulf-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiWaveStrike',
  type: 'region',
  parent: refs.locations.world,
  at: [2150, 778],
  notes: [['The gulf between Ethium and Korga.']],
})
