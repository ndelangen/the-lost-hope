import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Pot of Pitch',
  avatar: '/assets/items/pot-of-pitch.webp',
  icon: 'gi/GiFoundryBucket',
  category: 'Mount or Vehicle',
  currentOwner: null,
  carriedBy: null,
  craftedBy: null,
  stack: true,
  notes: [
    ['A pot of thick, sticky pitch. Warm it and spread it over seams and cracks to seal a hull.'],
  ],
})
