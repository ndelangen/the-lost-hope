import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Nimbus Harbour',
  illustration: '/assets/locations/nimbus-harbour-illustration.webp',
  icon: 'lucide/Anchor',
  type: 'district',
  parent: refs.locations.nimbus,
  at: [270, 708],
  map: { url: '/assets/maps/nimbus-harbour.jpg', width: 1536, height: 1024 },
  notes: [['Docks along Nimbus’s western edge.']],
})
