import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Last Rivet',
  illustration: '/assets/locations/the-last-rivet-illustration.webp',
  icon: 'gi/GiBeerHorn',
  type: 'building',
  parent: refs.locations.rustmoor,
  at: [430, 500],
  map: { url: '/assets/maps/the-last-rivet.jpg', width: 1536, height: 1024 },
  notes: [
    [
      'A big working-class tavern in ',
      refs.locations.rustmoor,
      ', with a rubble-stone ground floor under an upper floor clad in riveted ship plates. The taproom seats about fifty, and holds around seventy when it is packed.',
    ],
    [
      'The bar runs along the back wall, with a hatch behind it to the cellar. A small platform for musicians stands beside the front door, and a potted flower by the hearth. Behind the taproom are the kitchen, the pantry, two privies and an office, with a back door to a walled yard. A back room has a card table for eight.',
    ],
  ],
})
