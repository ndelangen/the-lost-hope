import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Sylvaranth Trade Landing',
  illustration: '/assets/locations/sylvaranth-trade-landing-illustration.webp',
  icon: 'gi/GiWoodenCrate',
  type: 'building',
  parent: refs.locations.sylvaranth,
  at: [512, 872],
  notes: [
    [
      'A clearing with three wooden storehouses where the forest track reaches ',
      refs.locations.sylvaranth,
      '. Goods from outside change hands here.',
    ],
  ],
  background: [
    [
      'Trade with ',
      refs.organizations.les_echappes,
      ' passes through here, including the inventions of ',
      refs.locations.tombe,
      ' that sell well among the elves.',
    ],
  ],
})
