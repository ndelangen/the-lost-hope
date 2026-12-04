import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Ride the Lightning Gun Deck',
  illustration: '/assets/locations/ride-the-lightning-gun-deck-illustration.webp',
  map: { url: '/assets/maps/ride-the-lightning-gun-deck.jpg', width: 2172, height: 1448 },
  aboard: refs.vehicles.ride_the_lightning,
  notes: [['Aboard ', refs.vehicles.ride_the_lightning, '.'], ['It has an escape pod.']],
})
