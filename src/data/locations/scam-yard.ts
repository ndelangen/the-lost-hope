import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'SCAM Yard',
  illustration: '/assets/locations/scam-yard-illustration.webp',
  icon: 'gi/GiWoodenFence',
  type: 'building',
  parent: refs.locations.rustmoor,
  at: [1290, 855],
  map: { url: '/assets/maps/scam-yard.jpg', width: 1536, height: 1024 },
  notes: [
    [
      'The yard of ',
      refs.organizations.scam,
      ' on the battlefield edge of ',
      refs.locations.rustmoor,
      ': trampled mud inside a tall plank fence, heaped with disputed salvage, every piece hung with a paper claim tag. Its battle map covers about 96 by 64 metres, north up.',
    ],
  ],
})
