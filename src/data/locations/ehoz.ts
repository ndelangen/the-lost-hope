import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Ehoz',
  illustration: '/assets/locations/ehoz-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiKnightBanner',
  type: 'region',
  parent: refs.locations.korga,
  at: [2282, 416],
  map: { url: '/assets/maps/ehoz.jpg', width: 3072, height: 2048 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [
    [
      'The realm of the 4th Marshal, an elders’ moot. The clan elders meet under an old oak and choose one Speaker to sit as marshal, and the moot can recall the Speaker. Proud, slow and stubborn: Ehoz never moves fast in the cold war.',
    ],
    [
      'Its old-way dwarves work in stone and runes and call the machine-worship of ',
      refs.locations.korgar,
      ' a betrayal of the craft. They still take Arcane Dust, but pour it into rune-carved stone (rune-golems, warding walls) instead of engines. The other dwarf realms cannot do without their runes.',
    ],
    ['Naming: Basque sounds.'],
  ],
})
