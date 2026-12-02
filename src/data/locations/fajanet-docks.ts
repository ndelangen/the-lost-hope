import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Fajanet Docks',
  illustration: '/assets/locations/fajanet-docks-illustration.webp',
  icon: 'lucide/Dock',
  type: 'district',
  parent: refs.locations.fajanet,
  at: [2483, 1114],
  notes: [['The docks serving ', refs.locations.fajanet, '.']],
})
