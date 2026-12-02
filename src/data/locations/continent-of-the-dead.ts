import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Continent of the Dead',
  illustration: '/assets/locations/continent-of-the-dead-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiDeathZone',
  aliases: ['Rotten Continent'],
  type: 'continent',
  parent: refs.locations.world,
  at: [1406, 794],
  map: { url: '/assets/maps/continent-of-the-dead.jpg', width: 3072, height: 2048 },
  notes: [
    [
      'A continent said by ',
      refs.npcs.roberto,
      ' to lie across the ',
      refs.locations.sea_of_unknown,
      '; the reliability of this claim is unconfirmed.',
    ],
  ],
})
