import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  icon: 'gi/GiHumanCannonball',
  name: 'Master of Puppets Gun Deck',
  illustration: '/assets/locations/master-of-puppets-gun-deck-illustration.webp',
  map: { url: '/assets/maps/master-of-puppets-gun-deck.jpg', width: 2172, height: 1448 },
  aboard: refs.vehicles.master_of_puppets,
  notes: [['Aboard ', refs.vehicles.master_of_puppets, '.']],
})
