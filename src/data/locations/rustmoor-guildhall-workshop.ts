import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Rustmoor Guildhall Workshop',
  illustration: '/assets/locations/rustmoor-guildhall-workshop-illustration.webp',
  icon: 'lucide/Hammer',
  type: 'district',
  parent: refs.locations.rustmoor_guildhall,
  at: [608, 176],
  notes: [
    [
      'The workshop of the ',
      refs.locations.rustmoor_guildhall,
      ', with a workbench, stacked lumber for the building work, and wide cart doors in its east wall.',
    ],
  ],
})
