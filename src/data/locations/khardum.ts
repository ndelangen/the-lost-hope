import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Khardüm',
  illustration: '/assets/locations/khardum-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiCrossedAxes',
  type: 'region',
  parent: refs.locations.vharza,
  at: [958, 722],
  map: { url: '/assets/maps/khardum.jpg', width: 3072, height: 2048 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [
    [
      'The realm of the 2nd Marshal, a grove of sentient world trees: ancient, slow and rooted. The elves lived among them until the Second Great War, and the trees could not march to save them. They have never forgiven themselves.',
    ],
    [
      'They cannot move or fight a war, so they pass their whole share of Arcane Dust on to the dwarf realms in exchange for being left alone. That is a big source of the secondary market in Dust.',
    ],
    ['Naming: Georgian and Caucasian sounds.'],
  ],
})
