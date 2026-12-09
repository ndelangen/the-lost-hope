import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Shadow Realm',
  illustration: '/assets/locations/shadow-realm-illustration.webp',
  icon: 'gi/GiSpectre',
  notes: [['A disorienting realm of shadow where travelers lose their way.']],
  background: [
    [
      'The layer between the world and the Entropy Plane, like the Shadowfell: the turbulence before final entropy. People the night shadow takes at ',
      refs.locations.fajanet,
      ' churn here as shadows before they are gone for good. The cosmology is on the leaking shadow arc.',
    ],
  ],
})
