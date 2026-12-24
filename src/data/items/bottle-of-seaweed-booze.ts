import { refs } from '#/data/generated/refs.ts'
import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Bottle of Seaweed Booze',
  avatar: '/assets/items/bottle-of-seaweed-booze.webp',
  icon: 'gi/GiDrinkMe',
  category: 'Food and Drink',
  currentOwner: null,
  carriedBy: null,
  craftedBy: refs.locations.the_caves_of_steel,
  stack: true,
  notes: [
    [
      'The drink of ',
      refs.locations.the_caves_of_steel,
      ', made of seaweed. It is lightly alcoholic and pretty unpleasant. There is also a 0.0 version, without the alcohol.',
    ],
  ],
})
