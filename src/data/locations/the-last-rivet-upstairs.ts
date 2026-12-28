import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Last Rivet Upstairs',
  illustration: '/assets/locations/the-last-rivet-upstairs-illustration.webp',
  icon: 'gi/GiBedLamp',
  type: 'district',
  parent: refs.locations.the_last_rivet,
  at: [1130, 362],
  map: { url: '/assets/maps/the-last-rivet-upstairs.jpg', width: 1536, height: 1024 },
  connections: [
    {
      id: 'stairs-down',
      type: 'passage',
      label: 'Stairs down to the taproom',
      destination: refs.locations.the_last_rivet,
      at: [1130, 368],
    },
  ],
  notes: [
    [
      'The guest floor of ',
      refs.locations.the_last_rivet,
      ': five rooms with two beds each along the front, a bunk room, a larger corner room, a washroom with a tub, and a linen store. The stairs come up at the east end of the corridor.',
    ],
  ],
})
