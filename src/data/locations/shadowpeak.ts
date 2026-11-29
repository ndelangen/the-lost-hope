import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'ShadowPeak',
  icon: 'gi/GiVillage',
  type: 'settlement',
  parent: refs.locations.drakemoor,
  at: [1852, 688],
  notes: [['A town ruled by ', refs.npcs.lord_malachar, '. Its residents fear their lord.']],
})
