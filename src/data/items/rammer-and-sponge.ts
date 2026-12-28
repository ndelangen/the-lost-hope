import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Rammer and Sponge',
  avatar: '/assets/items/rammer-and-sponge.webp',
  icon: 'gi/GiWoodStick',
  category: 'Mount or Vehicle',
  currentOwner: null,
  carriedBy: null,
  craftedBy: null,
  stack: true,
  notes: [
    [
      'A long pole for loading a cannon. One end rams the charge and ball home. The wet sponge on the other puts out sparks between shots.',
    ],
  ],
})
