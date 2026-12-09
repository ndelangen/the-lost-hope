import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Hekragoth',
  illustration: '/assets/locations/hekragoth-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiDrakkar',
  type: 'region',
  parent: refs.locations.hekra,
  at: [1168, 968],
  map: { url: '/assets/maps/hekragoth.jpg', width: 3072, height: 2048 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [
    [
      'The realm of the 6th Marshal, the High Jarl of the frost dwarves. She holds the seat because she keeps the great hearth-furnaces lit. Hekragoth burns Arcane Dust for heat as well as for war, which makes it the most Dust-hungry of the dwarf realms and the one that most needs ',
      refs.npcs.light_13th_marshal,
      ' alive. When the Dust runs late, the outlying holds freeze, and the Jarl is blamed.',
    ],
    [
      'Its rime-iron, a cold-forged metal that only takes shape in the glaciers, makes the toughest parts of every engine, so the other dwarf realms cannot do without Hekragoth.',
    ],
    ['Naming: Norse and Icelandic sounds.'],
  ],
})
