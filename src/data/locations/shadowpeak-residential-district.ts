import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'ShadowPeak Residential District',
  illustration: '/assets/locations/shadowpeak-residential-district-illustration.webp',
  icon: 'gi/GiFamilyHouse',
  type: 'district',
  parent: refs.locations.shadowpeak,
  at: [300, 620],
  notes: [['The residential area of ', refs.locations.shadowpeak, '.']],
})
