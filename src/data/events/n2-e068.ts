import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Jim and Victor rescue Abraham from the guildhall stables',
  day: 14,
  location: refs.locations.fairhaven_guildhall_stables,
  illustrations: ['/assets/scenes/jim-and-victor-rescue-abraham-from-the-guildhall-stables.webp'],
  mark: { type: 'icon', name: 'gi/GiStable' },
  notes: [
    [
      refs.pcs.jim,
      ' and ',
      refs.pcs.victor_dranzig,
      ' went to ',
      refs.locations.fairhaven_guildhall_stables,
      ' and freed ',
      refs.npcs.abraham,
      ', who had been locked inside during the invasion.',
    ],
  ],
})
