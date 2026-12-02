import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Penelope’s Alchemy Shop',
  illustration: '/assets/locations/penelope-s-alchemy-shop-illustration.webp',
  icon: 'lucide/FlaskConical',
  type: 'building',
  parent: refs.locations.fairhaven,
  at: [1560, 870],
  notes: [['The alchemy shop owned by ', refs.npcs.penelope, '.']],
})
