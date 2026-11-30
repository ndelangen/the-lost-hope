import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: "The party examines Crowy's contract",
  day: 16,
  location: refs.locations.the_sullen_monk,
  mark: { type: 'icon', name: 'gi/GiScrollQuill' },
  notes: [
    [
      refs.pcs.jim,
      ' distrusted ',
      refs.npcs.crowy,
      ' and demanded paperwork. ',
      refs.npcs.crowy,
      ' vomited up its contract, which ',
      refs.pcs.devan,
      ' examined.',
    ],
    [
      'The contract required basic care. The party cleaned the cage and kept ',
      refs.npcs.crowy,
      ' alive before ',
      refs.pcs.jim,
      ' cast Sleep on it and everyone retired to separate rooms.',
    ],
  ],
  illustrations: ['/assets/scenes/the-party-examines-crowy-s-contract.webp'],
})
