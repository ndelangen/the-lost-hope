import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Rustmoor Guildhall Booth',
  illustration: '/assets/locations/rustmoor-guildhall-booth-illustration.webp',
  icon: 'gi/GiTeleport',
  type: 'landmark',
  parent: refs.locations.rustmoor_guildhall,
  at: [646, 512],
  notes: [
    [
      'The booth of the ',
      refs.locations.rustmoor_guildhall,
      ': a domed brass-and-glass cabinet on a brass dais by the east windows of the main hall. It carries one person to the office of ',
      refs.npcs.light_13th_marshal,
      ', and only when he opens it.',
    ],
  ],
})
