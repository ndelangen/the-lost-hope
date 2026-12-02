import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Mountain Cliff',
  illustration: '/assets/locations/mountain-cliff-illustration.webp',
  icon: 'gi/GiCliffCrossing',
  type: 'landmark',
  parent: refs.locations.reve,
  at: [980, 1150],
  notes: [['A clifftop bearing a sign whose message was never recorded.']],
  map: { url: '/assets/locations/the-mountain-cliff.png', width: 1200, height: 800 },
})
