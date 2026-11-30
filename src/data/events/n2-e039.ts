import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Hunted by a small group of dinos',
  day: 10,
  location: refs.locations.badesh_forest,
  illustrations: ['/assets/scenes/hunted-by-a-small-group-of-dinos.webp'],
  mark: { type: 'icon', name: 'gi/GiVelociraptorTracks' },
  notes: [
    ['A small group of dinos spotted the party, and the party was hunted and chased.'],
    [
      refs.npcs.abraham,
      ' (',
      refs.pcs.victor_dranzig,
      "'s donkey) hauled ass — the party piled into his cart and he raced them to safety.",
    ],
    ['Party: ', refs.pcs.jim, ', ', refs.pcs.william_greenhove, ', ', refs.pcs.devan],
  ],
})
