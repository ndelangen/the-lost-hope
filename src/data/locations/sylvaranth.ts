import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Sylvaranth',
  illustration: '/assets/locations/sylvaranth-illustration.webp',
  icon: 'gi/GiElfEar',
  type: 'region',
  parent: refs.locations.selane,
  at: [2404, 1320],
  notes: [
    [
      'A small elven enclave deep in the eastern forest: about 1,500 elves living in some twenty giant hollow trees on arching roots, with woven huts hanging from their limbs and rope bridges between them, at the foot of a tall cliff where a waterfall drops into a pool.',
    ],
  ],
  background: [
    ['What is left of the elves after the Second Great War, enclosed by Selane.'],
    ['Naming: old Welsh and Breton (elven) sounds.'],
  ],
  map: { url: '/assets/maps/sylvaranth.jpg', width: 1536, height: 1024 },
})
