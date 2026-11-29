import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Sylvaranth',
  icon: 'gi/GiElfEar',
  type: 'region',
  parent: refs.locations.selane,
  at: [1202, 660],
  notes: [['A small elven enclave deep in the eastern forest.']],
  background: [
    ['What is left of the elves after the Second Great War, enclosed by Selane.'],
    ['Naming: old Welsh and Breton (elven) sounds.'],
  ],
})
