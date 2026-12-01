import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Badesh Inn',
  icon: 'gi/GiTavernSign',
  type: 'building',
  parent: refs.locations.badesh,
  at: [1610, 1010],
  notes: [['A log inn on the east side of the central square of ', refs.locations.badesh, '.']],
})
