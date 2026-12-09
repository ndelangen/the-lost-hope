import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Aetherion',
  illustration: '/assets/locations/aetherion-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiGreekTemple',
  type: 'region',
  parent: refs.locations.ethium,
  at: [708, 1140],
  map: { url: '/assets/maps/aetherion.jpg', width: 3072, height: 2048 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [
    [
      'The realm of the 8th Marshal, the Archon of the city dwarves, chosen by the richest houses. Aetherion is one great ringed city: forges in the outer ring, temples in the middle, noble banking houses at the core.',
    ],
    [
      'It lends to every side of the dwarves’ cold war, profits from the stalemate and wants it to last forever. After the invasion it took the biggest slice of the land of ',
      refs.npcs.light_13th_marshal,
      '. ',
      refs.organizations.hell_s_brokers,
      ' do business in its core ring.',
    ],
    ['Naming: Greek sounds.'],
  ],
})
