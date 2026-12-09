import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Vharzakar',
  illustration: '/assets/locations/vharzakar-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiCamel',
  type: 'region',
  parent: refs.locations.vharza,
  at: [424, 892],
  map: { url: '/assets/maps/vharzakar.jpg', width: 3072, height: 2048 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [
    [
      'The realm of the 7th Marshal, the Shah of the water dwarves. They live dug into rock and sand and dig qanats, deep water channels under the desert, and whoever holds the water rules. The other dwarf realms cannot do without Vharzakar’s glass and lenses, the best in the world.',
    ],
    [
      refs.organizations.the_vharzakar_hive,
      ' lives beneath it and keeps breaking into the channels, so half the Shah’s army faces down.',
    ],
    ['Naming: Persian sounds.'],
  ],
})
