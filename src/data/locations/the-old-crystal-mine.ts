import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Old Crystal Mine',
  illustration: '/assets/locations/the-old-crystal-mine-illustration.webp',
  icon: 'gi/GiMinerals',
  type: 'dungeon',
  parent: refs.locations.the_old_battlefield,
  at: [300, 90],
  notes: [
    [
      'An abandoned dwarven mine at the edge of ',
      refs.locations.the_old_battlefield,
      ', close to ',
      refs.locations.rustmoor,
      '. Dwarven markings are cut into its walls.',
    ],
  ],
  background: [
    [
      'The dwarves dug it for crystals to power their war machines in the Second Great War. Once the machines ran on Arcane Dust, the mine was no longer needed and was abandoned.',
    ],
  ],
})
