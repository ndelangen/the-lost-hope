import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Badesh',
  illustration: '/assets/locations/badesh-illustration.webp',
  icon: 'gi/GiHutsVillage',
  type: 'settlement',
  size: 'town',
  parent: refs.locations.reve,
  at: [720, 1500],
  notes: [
    [
      'A rugged forest town of about 2,000 people in a cove at the foot of the mountains, hometown of ',
      refs.pcs.victor_dranzig,
      '. Half port, half lumberyard, built of log cabins and moveable log houses on wheels, with large livestock pastures cut into the deep forest around it. It has no wall: a narrow clearing is all that separates the town from the forest.',
    ],
  ],
  map: { url: '/assets/maps/badesh.jpg', width: 3072, height: 2048 },
})
