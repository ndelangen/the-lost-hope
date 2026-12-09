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
      'Its coasts are held by Violet Fungus Necrohulks, so no landing by sea survives. Inland, a Gulthias Blight and the blights it seeds kill the land: that is the curse, spreading. Their servants are blights and drained husks that drink Arcane Dust through their roots. There are no souls left here to save.',
    ],
    [
      'At the heart of the continent is the realm of the 3rd Marshal, the evil there. It burns Arcane Dust to wear a second thin place into the world. ',
      refs.npcs.light_13th_marshal,
      ' holds ',
      refs.locations.fajanet,
      ' steady, but the day he puts down his pen, the 3rd Marshal opens its own rift with no one to regulate it. It must be killed before Light’s plan can succeed. What it is has not been decided.',
    ],
  ],
})
