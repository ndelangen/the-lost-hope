import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Master of Puppets Main Deck',
  illustration: '/assets/locations/master-of-puppets-main-deck-illustration.webp',
  map: { url: '/assets/maps/master-of-puppets-main-deck.jpg', width: 2172, height: 1448 },
  deck: { vessel: refs.items.master_of_puppets },
  notes: [['Aboard ', refs.items.master_of_puppets, '.']],
})
