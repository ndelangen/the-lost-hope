import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Silencio',
  illustration: '/assets/locations/silencio-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiColumnVase',
  type: 'region',
  parent: refs.locations.ethium,
  at: [2512, 1384],
  map: { url: '/assets/maps/silencio.jpg', width: 3072, height: 2048 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [
    [
      'The realm of the 5th Marshal, a duergar autocrat who rules from the deep and whom few surface folk have ever seen. Up top, the mountain towns are quiet, half-empty and watched. Everything that matters is below. Silence is law, because sound carries down the shafts.',
    ],
    [
      'The boring engines of ',
      refs.locations.korgar,
      ' broke into its tunnels, the bitterest feud between the dwarves.',
    ],
    ['Naming: Iberian sounds.'],
  ],
})
