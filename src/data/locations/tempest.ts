import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Tempest',
  icon: 'gi/GiWhirlwind',
  illustration: '/assets/locations/tempest-illustration.webp',
  type: 'settlement',
  size: 'town',
  parent: refs.locations.three_sky_kingdoms,
  at: [1260, 840],
  map: { url: '/assets/maps/tempest.jpg', width: 1536, height: 1024, schematicPositions: true },
  notes: [
    [
      'The noble rulers of the sky islands reside here. A colosseum provides entertainment through combat.',
    ],
    [
      'The third inhabited ',
      refs.locations.three_sky_kingdoms,
      ' destination. It is governed by a northern house of Air Genasi, whose moving island allows them to preserve a nomadic tradition without leaving the settlement.',
    ],
    [
      'Tempest has one known shape-changing dungeon that also serves as a training site for the Arcane University.',
    ],
  ],
})
