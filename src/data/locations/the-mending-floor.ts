import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Mending Floor',
  icon: 'gi/GiAutoRepair',
  type: 'building',
  parent: refs.locations.the_caves_of_steel,
  at: [1900, 1545],
  notes: [
    [
      'The workshop level of ',
      refs.locations.the_caves_of_steel,
      ', down among the docks. Everything that breaks comes here and leaves again, patched over older patches. Along the walls hang tools whose handles have been replaced so often that nobody knows which part is the original.',
    ],
  ],
})
