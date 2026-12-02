import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'SCAM Yard Hoist',
  illustration: '/assets/locations/scam-yard-hoist-illustration.webp',
  icon: 'gi/GiCargoCrane',
  type: 'landmark',
  parent: refs.locations.scam_yard,
  at: [1115, 700],
  notes: [
    ['A tall timber frame with a chain and pulley, for lifting heavy salvage off the carts.'],
  ],
})
