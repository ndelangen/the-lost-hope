import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Korgar',
  illustration: '/assets/locations/korgar-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiBlacksmith',
  type: 'region',
  parent: refs.locations.korga,
  at: [2538, 1066],
  map: { url: '/assets/maps/korgar.jpg', width: 3072, height: 2048 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [
    [
      'The realm of the 9th Marshal, a machine mind. The great engine the dwarves built to run the Second Great War now runs Korgar. The dwarves tend it like priests and obey its orders. The seat is an old dwarf seat that the machine took over after the war.',
    ],
    [
      'Its machine dwarves built the war machines that beat the elves, and they burrow with Dust-driven boring engines. The other dwarf realms cannot do without Korgar’s engines. Those engines broke into the tunnels of ',
      refs.locations.silencio,
      ', the bitterest feud between the dwarves.',
    ],
    ['Naming: Turkic steppe; the dwarven war-forges sounds.'],
  ],
})
