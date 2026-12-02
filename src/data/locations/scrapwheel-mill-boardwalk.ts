import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Scrapwheel Mill Boardwalk',
  icon: 'gi/GiDoor',
  type: 'landmark',
  parent: refs.locations.scrapwheel_mill,
  at: [800, 655],
  notes: [
    [
      "A plank boardwalk on posts along the south side of the mill, over the sludge, with the miller's door and a lantern. Steps lead down to the footbridge.",
    ],
  ],
})
