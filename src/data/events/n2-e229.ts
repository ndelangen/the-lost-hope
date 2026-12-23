import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Cassian frees the four soldiers in the barracks',
  day: 24,
  location: refs.locations.ride_the_lightning_main_deck,
  mark: { type: 'avatar', of: refs.pcs.cassian_veyl },
  notes: [
    [
      refs.pcs.cassian_veyl,
      ' returned to the barracks and checked the shapes under the blankets. They were four bound ',
      refs.npcs.tempest_soldier,
      's, alive and barely able to walk. He cut them loose and sent them toward the bow through the rooms the party had cleared.',
    ],
  ],
  illustrations: ['/assets/scenes/cassian-frees-the-four-soldiers-in-the-barracks.webp'],
})
