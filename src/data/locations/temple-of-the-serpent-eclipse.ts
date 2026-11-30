import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Temple of the Serpent Eclipse',
  icon: 'gi/GiTempleGate',
  illustration: '/assets/locations/temple-of-the-serpent-eclipse-illustration.webp',
  type: 'dungeon',
  parent: refs.locations.skynet,
  at: [1375, 620],
  map: {
    url: '/assets/maps/temple-of-the-serpent-eclipse.jpg',
    width: 1536,
    height: 1024,
    schematicPositions: true,
  },
  notes: [
    [
      'A dungeon entered with authorization from a noble authority or the ',
      refs.organizations.adventurers_guild,
      '.',
    ],
    ['The ancient serpent-themed complex hangs over an abyss.'],
    [
      'The dungeon claims the essence of people who die inside and returns them as its assassins. Its operators retain ten percent of recovered treasure.',
    ],
  ],
})
