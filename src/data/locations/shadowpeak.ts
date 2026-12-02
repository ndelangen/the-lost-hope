import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'ShadowPeak',
  illustration: '/assets/locations/shadowpeak-illustration.webp',
  icon: 'gi/GiVillage',
  type: 'settlement',
  size: 'town',
  parent: refs.locations.drakemoor,
  at: [1948, 527],
  map: { url: '/assets/maps/shadowpeak.jpg', width: 1536, height: 1024 },
  notes: [['A town ruled by ', refs.npcs.lord_malachar, '. Its residents fear their lord.']],
})
