import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Aboard Celesta',
  aboard: refs.vehicles.celesta,
  illustration: '/assets/locations/the-boat-to-fajanet-celesta-illustration.webp',
  icon: 'gi/GiCaravel',
  type: 'route',
  parent: refs.locations.the_sundered_march,
  notes: [
    [
      'The voyage that carried ',
      refs.pcs.jim,
      ', ',
      refs.pcs.william_greenhove,
      ', and ',
      refs.pcs.revin_grumblefist,
      ' to ',
      refs.locations.fajanet,
      '.',
    ],
  ],
  map: { url: '/assets/locations/the-boat.png', width: 1200, height: 800 },
})
