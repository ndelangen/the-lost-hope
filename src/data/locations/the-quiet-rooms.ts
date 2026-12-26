import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Quiet Rooms',
  icon: 'gi/GiMedicalPack',
  type: 'building',
  parent: refs.locations.the_caves_of_steel,
  at: [2080, 890],
  notes: [
    [
      'The sickrooms of ',
      refs.locations.the_caves_of_steel,
      ': low lamps, clean cots and buckets of seawater. The hum of the machines hardly reaches here.',
    ],
  ],
})
