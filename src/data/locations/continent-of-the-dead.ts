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
  background: [
    [
      'The realm of the 3rd Marshal, a lich. Its armies and servants are undead that burn Arcane Dust like fuel, since Dust is entropy turned solid. They need no food, and the lich wants more Dust every year. There are no souls left here to save.',
    ],
    [
      'The land was killed to make the lich undying: that is the curse. Killing the lich lets the land live again. Finding its phylactery is the hard part.',
    ],
  ],
})
