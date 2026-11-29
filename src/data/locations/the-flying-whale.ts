import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Flying Whale',
  icon: 'gi/GiCargoShip',
  illustration: '/assets/locations/sylvias-flying-bazaar-illustration.png',
  type: 'route',
  parent: refs.locations.world,
  at: [1044, 553],
  notes: [
    [
      'A flying warship captained by ',
      refs.npcs.sylvia,
      ', roughly 120 metres long and 90 metres wide. Its upper deck is a bazaar containing ',
      refs.locations.bob_s_stall,
      ', its middle deck holds bars and ',
      refs.locations.gambling_deck,
      ', and its lower deck contains sleeping quarters and ',
      refs.locations.lower_stables,
      '.',
    ],
  ],
})
