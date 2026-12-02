import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Rustmoor Guildhall Job Board',
  illustration: '/assets/locations/rustmoor-guildhall-job-board-illustration.webp',
  icon: 'gi/GiFoldedPaper',
  type: 'landmark',
  parent: refs.locations.rustmoor_guildhall,
  at: [352, 776],
  notes: [
    [
      'The new job board of the ',
      refs.locations.rustmoor_guildhall,
      ', on the post nearest the main doors.',
    ],
  ],
})
