import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Drakemoor',
  publicMapLandmark: true,
  icon: 'fa/FaDragon',
  type: 'region',
  parent: refs.locations.vharza,
  at: [1045, 619],
  map: { url: '/assets/maps/drakemoor.jpg', width: 1536, height: 1024 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [
    [
      'The realm of ',
      refs.npcs.the_12th_marshal,
      ', the dragon worshipped in its snowy mountains.',
    ],
    ['Naming: Cornish and Welsh moorland sounds.'],
  ],
})
