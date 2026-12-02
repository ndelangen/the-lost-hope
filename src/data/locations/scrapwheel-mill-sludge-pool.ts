import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Scrapwheel Mill Sludge Pool',
  icon: 'gi/GiSwamp',
  type: 'landmark',
  parent: refs.locations.scrapwheel_mill,
  at: [560, 360],
  notes: [
    [
      'The sludge river, backed up behind the jammed wheel into a wide, knee-deep pool of yellow-brown muck with rags floating in it.',
    ],
  ],
})
