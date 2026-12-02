import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Scrapwheel Mill Sack Shed',
  icon: 'lucide/Barrel',
  type: 'building',
  parent: refs.locations.scrapwheel_mill,
  at: [1090, 365],
  notes: [
    ['An open shed of patched iron north-east of the mill where the sacks and barrels are kept.'],
  ],
})
