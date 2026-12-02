import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Holy Site (mountains)',
  illustration: '/assets/locations/holy-site-illustration.webp',
  icon: 'gi/GiByzantinTemple',
  type: 'landmark',
  parent: refs.locations.reve,
  at: [1600, 1300],
  notes: [
    [
      'The holy site represents the domain of ',
      refs.npcs.misha,
      ', a safe haven he created for his ',
      refs.beasts.dragon_children,
      '.',
    ],
    [
      'A holy site between ',
      refs.locations.mountain_cliff,
      ' and the ',
      refs.locations.puzzle_room,
      '.',
    ],
  ],
  map: { url: '/assets/locations/holy-site-mountains.png', width: 1200, height: 800 },
})
