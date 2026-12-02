import { refs } from '#/data/generated/refs.ts'
import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Purple Dragon Horn',
  avatar: '/assets/items/purple-dragon-horn.webp',
  icon: 'gi/GiHornInternal',
  category: 'Trade Good',
  currentOwner: null,
  carriedBy: null,
  craftedBy: null,
  notes: [
    [
      'The original form of the ',
      refs.items.serpent_eclipse_trial_disk,
      '. It no longer exists separately after transforming during ',
      refs.events.n2_e128,
      '.',
    ],
  ],
})
