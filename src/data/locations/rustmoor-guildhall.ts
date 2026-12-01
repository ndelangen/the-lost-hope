import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: "Rustmoor Adventurers' Guildhall",
  illustration: '/assets/locations/rustmoor-guildhall-illustration.webp',
  type: 'building',
  parent: refs.locations.rustmoor,
  at: [650, 445],
  map: { url: '/assets/maps/rustmoor-guildhall.jpg', width: 1536, height: 1024 },
  notes: [
    [
      'A hall of the ',
      refs.organizations.adventurers_guild,
      ' that is being established in ',
      refs.locations.rustmoor,
      '. It is not fully operational yet: scaffolding still stands in the main hall and the bunks upstairs are bare frames. Its map shows the ground floor on the left and the gallery above it on the right.',
    ],
  ],
})
