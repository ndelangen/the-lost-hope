import { refs } from '#/data/generated/refs.ts'
import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Dagger of the Zodiac Signs',
  avatar: '/assets/items/dagger-of-the-zodiac-signs.webp',
  icon: 'gi/GiBroadDagger',
  category: 'Weapon',
  currentOwner: null,
  carriedBy: null,
  craftedBy: null,
  notes: [
    [
      'A divine dagger bound to the person who accepts it. It was the heart and magical core of the ',
      refs.locations.temple_of_the_serpent_eclipse,
      ', a sentient plane that depended on the dagger to survive. It fuses into the accepting bearer’s arm and cannot simply be removed or handed to someone else. Its remaining powers are not yet recorded.',
    ],
  ],
  background: [
    [
      'The Shadow, the ',
      refs.npcs.throne_figure_in_jim_s_vision,
      ', can speak to the bearer through the dagger, and shows itself in flashes: the bearer stands where he is and in total darkness at the same time. It can also move the arm the dagger is fused into. It wants a body to step into the material world with.',
    ],
  ],
})
