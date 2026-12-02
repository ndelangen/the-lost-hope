import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Cendrée',
  illustration: '/assets/locations/cendree-illustration.webp',
  icon: 'gi/GiSmokingVolcano',
  type: 'wilderness',
  parent: refs.locations.tombe,
  at: [1040, 750],
  notes: [['A tiny volcanic island beside Tombe.']],
  background: [
    [
      'The people of ',
      refs.locations.tombe,
      ' never go there and believe it is uninhabited. In fact ',
      refs.organizations.les_echappes,
      ' hide out there, and one of ',
      refs.items.the_twin_caskets,
      ' stands in their hideout.',
    ],
    [
      'Ships between the two islands once made the crossing, so a voyage across the strait would probably be tolerated. Nobody wants to go back to the place where they would be eaten.',
    ],
  ],
})
