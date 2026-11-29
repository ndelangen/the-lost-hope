import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Continent of the Dead',
  publicMapLandmark: true,
  icon: 'gi/GiDeathZone',
  aliases: ['Rotten Continent'],
  type: 'continent',
  parent: refs.locations.world,
  at: [1406, 794],
  map: { url: '/assets/maps/continent-of-the-dead.jpg', width: 1536, height: 1024 },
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
