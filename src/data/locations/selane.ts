import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Selane',
  illustration: '/assets/locations/selane-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiAncientColumns',
  type: 'region',
  parent: refs.locations.ethium,
  at: [1978, 764],
  map: { url: '/assets/maps/selane.jpg', width: 3072, height: 2048 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [
    [
      'The realm of the 10th Marshal, who rules the orc war-bands. The orcs are not happy about the mechanisation of warfare.',
    ],
    [
      'They keep the elves of ',
      refs.locations.sylvaranth,
      ' alive for their old magic, as a backup.',
    ],
    ['Naming: Sicilian and Mediterranean sounds.'],
  ],
})
