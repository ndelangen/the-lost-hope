import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'World',
  illustration: '/assets/locations/world-illustration.webp',
  icon: 'fa/FaGlobe',
  map: { url: '/assets/maps/world.jpg', width: 3072, height: 2048 },
  notes: [
    ['The campaign world of The Lost Hope, with a typical medieval-fantasy character.'],
    [
      'Dwarven technology exists but is generally available only to the wealthy; most people live simple lives.',
    ],
  ],
})
