import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Nimbus',
  additionalPortraits: [
    {
      url: '/assets/locations/nimbus-ferry-worker-portrait.webp',
      description: 'Nimbus ferry worker',
    },
  ],
  icon: 'lucide/Cloud',
  illustration: '/assets/locations/nimbus-illustration.webp',
  type: 'settlement',
  size: 'town',
  parent: refs.locations.three_sky_kingdoms,
  at: [338, 174],
  map: { url: '/assets/maps/nimbus.jpg', width: 1536, height: 1024, schematicPositions: true },
  notes: [
    [
      'The first inhabited ',
      refs.locations.three_sky_kingdoms,
      ' destination and their main arrival, screening, and trading hub. Visitors transfer onward by small flying ferries, while apprentices, crafters, alchemists, and blacksmiths work throughout the settlement.',
    ],
    [
      'A high-ranking dungeon is known here. A goblin-run transport company handles travel around the island.',
    ],
    ['No dwarves were present when the party arrived.'],
  ],
})
